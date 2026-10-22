import { LightningElement } from 'lwc';
import { SERVICE_GRAPH } from 'data/demo';

const NODE_W = 236;
const NODE_H = 49;
const DRAG_THRESHOLD = 8;
const MIN_SCALE = 0.3;
const MAX_SCALE = 4;

export default class ServiceGraph extends LightningElement {
    static renderMode = 'light';
    viewValue = 'infrastructure';
    edgePaths = [];

    _positions = Object.fromEntries(
        SERVICE_GRAPH.nodes.map((node) => [node.id, { x: node.x, y: node.y }])
    );
    _view = { scale: 1, x: 0, y: 0 };
    _fitted = false;
    _userMovedView = false;
    _stage;
    _world;
    _listenersAbort;
    _resizeObserver;
    _draggingNodeId = null;
    _panning = false;
    _dragMoved = false;
    _capturedPointer = null;
    _lastX = 0;
    _lastY = 0;
    _pinching = false;
    _gestureScale = 1;

    get viewOptions() {
        return [
            { label: 'Infrastructure', value: 'infrastructure' },
            { label: 'Application', value: 'application' },
            { label: 'Business Service', value: 'business' },
        ];
    }

    get nodes() {
        return SERVICE_GRAPH.nodes.map((node) => ({
            ...node,
            hasBadge: Boolean(node.incident || node.warning),
            nodeClass: node.root ? 'c-graph-node c-graph-node_root' : 'c-graph-node',
            iconClass: `c-graph-node__icon c-graph-node__icon_${node.tone}`,
        }));
    }

    connectedCallback() {
        this.edgePaths = this._computeEdgePaths();
    }

    renderedCallback() {
        this._ensureMarkers();
        this._bindCanvas();
        this._observeStage();
        this._placeNodes();
        this._drawEdges();
        if (!this._fitted) {
            this._fitted = true;
            requestAnimationFrame(() => this._fitView());
        } else {
            this._applyView();
        }
    }

    disconnectedCallback() {
        this._resizeObserver?.disconnect();
        this._resizeObserver = undefined;
        this._listenersAbort?.abort();
        this._listenersAbort = undefined;
        this._stage = undefined;
        this._world = undefined;
    }

    handleViewChange(event) {
        this.viewValue = event.detail.value;
    }

    handleZoomIn() {
        this._zoomBy(1.2);
    }

    handleZoomOut() {
        this._zoomBy(1 / 1.2);
    }

    handleDownload() {
        const blob = new Blob([this._exportSvg()], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'service-graph-bangalore-fiber.svg';
        link.click();
        URL.revokeObjectURL(url);
    }

    _bindCanvas() {
        const stage = this.querySelector('.c-graph__stage');
        const world = this.querySelector('.c-graph__world');
        if (!stage || !world) return;
        if (this._stage === stage) {
            this._world = world;
            return;
        }

        this._listenersAbort?.abort();
        this._listenersAbort = new AbortController();
        const { signal } = this._listenersAbort;
        this._stage = stage;
        this._world = world;

        stage.addEventListener('pointerdown', (event) => this._onPointerDown(event), { signal });
        stage.addEventListener('pointermove', (event) => this._onPointerMove(event), { signal });
        stage.addEventListener('pointerup', (event) => this._onPointerUp(event), { signal });
        stage.addEventListener('pointercancel', (event) => this._onPointerUp(event), { signal });
        stage.addEventListener('wheel', (event) => this._onWheel(event), { signal, passive: false });
        stage.addEventListener('dblclick', (event) => this._onDblClick(event), { signal });
        stage.addEventListener(
            'gesturestart',
            (event) => {
                event.preventDefault();
                this._pinching = true;
                this._gestureScale = 1;
            },
            { signal }
        );
        stage.addEventListener(
            'gesturechange',
            (event) => {
                event.preventDefault();
                const pt = this._pointerLocal(event);
                this._zoomAt(event.scale / this._gestureScale, pt.x, pt.y);
                this._gestureScale = event.scale;
            },
            { signal }
        );
        stage.addEventListener(
            'gestureend',
            (event) => {
                event.preventDefault();
                this._pinching = false;
            },
            { signal }
        );
    }

    _observeStage() {
        if (this._resizeObserver || typeof ResizeObserver === 'undefined') return;
        const stage = this._stage || this.querySelector('.c-graph__stage');
        if (!stage) return;
        this._resizeObserver = new ResizeObserver(() => {
            if (!this._userMovedView) this._fitView();
        });
        this._resizeObserver.observe(stage);
    }

    _onPointerDown(event) {
        if (event.button) return;
        if (this._isNodeControl(event)) return;

        event.preventDefault();
        this._lastX = event.clientX;
        this._lastY = event.clientY;
        this._dragMoved = false;

        const node = this._nodeFromEvent(event);
        if (node) {
            this._draggingNodeId = node.getAttribute('data-node');
            return;
        }

        this._panning = true;
        this._stage.classList.add('c-graph__stage_panning');
        this._capturePointer(event);
    }

    _onPointerMove(event) {
        if (this._draggingNodeId) {
            const dx = event.clientX - this._lastX;
            const dy = event.clientY - this._lastY;
            if (!this._dragMoved && dx * dx + dy * dy < DRAG_THRESHOLD * DRAG_THRESHOLD) {
                return;
            }
            if (!this._dragMoved) {
                this._dragMoved = true;
                this._userMovedView = true;
                this._capturePointer(event);
                this._nodeEl(this._draggingNodeId)?.classList.add('c-graph-node_dragging');
            }
            const pos = this._positions[this._draggingNodeId];
            if (pos) {
                this._setNodePos(
                    this._draggingNodeId,
                    pos.x + dx / this._view.scale,
                    pos.y + dy / this._view.scale
                );
                this._relinkNode(this._draggingNodeId);
            }
            this._lastX = event.clientX;
            this._lastY = event.clientY;
            return;
        }

        if (!this._panning) return;
        this._userMovedView = true;
        this._view.x += event.clientX - this._lastX;
        this._view.y += event.clientY - this._lastY;
        this._lastX = event.clientX;
        this._lastY = event.clientY;
        this._applyView();
    }

    _onPointerUp() {
        if (this._draggingNodeId) {
            this._nodeEl(this._draggingNodeId)?.classList.remove('c-graph-node_dragging');
            if (this._dragMoved) {
                this.edgePaths = this._computeEdgePaths();
            }
        }
        this._draggingNodeId = null;
        this._panning = false;
        this._dragMoved = false;
        this._stage?.classList.remove('c-graph__stage_panning');
        this._releasePointer();
    }

    _onWheel(event) {
        event.preventDefault();
        if (this._pinching) return;
        const pt = this._pointerLocal(event);
        if (!event.ctrlKey && !event.metaKey && Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
            this._userMovedView = true;
            this._view.x -= event.deltaX;
            this._view.y -= event.deltaY;
            this._applyView();
            return;
        }
        this._zoomAt(this._wheelZoomFactor(event), pt.x, pt.y);
    }

    _onDblClick(event) {
        if (this._isNodeControl(event)) return;
        event.preventDefault();
        const pt = this._pointerLocal(event);
        this._zoomAt(1.5, pt.x, pt.y);
    }

    _zoomBy(factor) {
        const stage = this._stage;
        if (!stage) return;
        this._zoomAt(factor, stage.clientWidth / 2, stage.clientHeight / 2);
    }

    _zoomAt(factor, cx, cy) {
        const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, this._view.scale * factor));
        const ratio = next / this._view.scale;
        this._userMovedView = true;
        this._view.x = cx - (cx - this._view.x) * ratio;
        this._view.y = cy - (cy - this._view.y) * ratio;
        this._view.scale = next;
        this._applyView();
    }

    _wheelZoomFactor(event) {
        let delta = event.deltaY;
        if (event.deltaMode === 1) delta *= 16;
        if (event.deltaMode === 2) delta *= 120;
        delta = Math.max(-120, Math.min(120, delta));
        return Math.exp(-delta * 0.002);
    }

    _pointerLocal(event) {
        const box = this._stage.getBoundingClientRect();
        return { x: event.clientX - box.left, y: event.clientY - box.top };
    }

    _isNodeControl(event) {
        const path = this._eventPath(event);
        return path.some((el) => {
            if (!el || el.nodeType !== 1) return false;
            return (
                el.classList?.contains('c-graph-node__menu') ||
                el.tagName === 'LIGHTNING-BUTTON-ICON' ||
                el.tagName === 'BUTTON'
            );
        });
    }

    _nodeFromEvent(event) {
        const path = this._eventPath(event);
        for (const el of path) {
            if (el?.classList?.contains('c-graph-node')) return el;
        }
        const target = event.target;
        if (target?.closest) return target.closest('.c-graph-node');
        return null;
    }

    _eventPath(event) {
        try {
            return event.composedPath ? event.composedPath() : [];
        } catch {
            return [];
        }
    }

    _capturePointer(event) {
        if (this._capturedPointer != null || !this._stage) return;
        try {
            this._stage.setPointerCapture(event.pointerId);
            this._capturedPointer = event.pointerId;
        } catch {
            /* Synthetic or already-released pointers cannot be captured. */
        }
    }

    _releasePointer() {
        if (this._capturedPointer == null || !this._stage) return;
        try {
            this._stage.releasePointerCapture(this._capturedPointer);
        } catch {
            /* Capture was already released with the pointer. */
        }
        this._capturedPointer = null;
    }

    _nodeEl(id) {
        return this.querySelector(`[data-node="${id}"]`);
    }

    _setNodePos(id, x, y) {
        this._positions[id] = { x, y };
        const el = this._nodeEl(id);
        if (!el) return;
        el.style.setProperty('--node-x', `${x}px`);
        el.style.setProperty('--node-y', `${y}px`);
    }

    _placeNodes() {
        SERVICE_GRAPH.nodes.forEach((node) => {
            const pos = this._positions[node.id];
            if (!pos) return;
            const el = this._nodeEl(node.id);
            if (!el) return;
            el.style.setProperty('--node-x', `${pos.x}px`);
            el.style.setProperty('--node-y', `${pos.y}px`);
        });
    }

    _applyView() {
        if (!this._world) this._world = this.querySelector('.c-graph__world');
        if (!this._world) return;
        this._world.style.setProperty('--graph-tx', `${this._view.x}px`);
        this._world.style.setProperty('--graph-ty', `${this._view.y}px`);
        this._world.style.setProperty('--graph-scale', String(this._view.scale));
    }

    _fitView() {
        const stage = this._stage || this.querySelector('.c-graph__stage');
        if (!stage) return;
        const width = stage.clientWidth;
        const height = stage.clientHeight;
        if (!width || !height) return;

        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        Object.values(this._positions).forEach((pos) => {
            minX = Math.min(minX, pos.x);
            minY = Math.min(minY, pos.y);
            maxX = Math.max(maxX, pos.x + NODE_W);
            maxY = Math.max(maxY, pos.y + NODE_H);
        });
        const boxW = Math.max(1, maxX - minX);
        const boxH = Math.max(1, maxY - minY);
        const pad = 56;
        this._view.scale = Math.min(1.15, (width - pad * 2) / boxW, (height - pad * 2) / boxH);
        this._view.x = width / 2 - (minX + boxW / 2) * this._view.scale;
        this._view.y = height / 2 - (minY + boxH / 2) * this._view.scale;
        this._applyView();
    }

    _relinkNode(id) {
        SERVICE_GRAPH.edges.forEach((edge) => {
            if (edge.from !== id && edge.to !== id) return;
            const path = this.querySelector(`[data-edge="${edge.id}"]`);
            if (path) path.setAttribute('d', this._edgePath(edge));
        });
    }

    _drawEdges() {
        const next = this._computeEdgePaths();
        const prev = this.edgePaths.map((path) => path.d).join('|');
        const incoming = next.map((path) => path.d).join('|');
        if (prev === incoming) {
            next.forEach((edge) => {
                const path = this.querySelector(`[data-edge="${edge.id}"]`);
                if (path && path.getAttribute('d') !== edge.d) {
                    path.setAttribute('d', edge.d);
                }
            });
            return;
        }
        this.edgePaths = next;
    }

    _computeEdgePaths() {
        return SERVICE_GRAPH.edges.map((edge) => ({
            id: edge.id,
            d: this._edgePath(edge),
            linkClass: edge.incident ? 'c-graph__link c-graph__link_incident' : 'c-graph__link',
        }));
    }

    _edgePath(edge) {
        const from = this._positions[edge.from];
        const to = this._positions[edge.to];
        if (!from || !to) return '';
        const fromEl = this._nodeEl(edge.from);
        const toEl = this._nodeEl(edge.to);
        const fromW = fromEl?.offsetWidth || NODE_W;
        const fromH = fromEl?.offsetHeight || NODE_H;
        const toH = toEl?.offsetHeight || NODE_H;
        const x1 = from.x + fromW;
        const y1 = from.y + fromH / 2;
        const x2 = to.x;
        const y2 = to.y + toH / 2;
        const cx = (x1 + x2) / 2;
        return `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
    }

    _ensureMarkers() {
        const host = this.querySelector('.c-graph__marker-defs');
        if (!host || host.querySelector('#graph-arrow')) return;
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        defs.appendChild(this._marker('graph-arrow', 'c-graph__arrow'));
        defs.appendChild(this._marker('graph-arrow-incident', 'c-graph__arrow_incident'));
        host.appendChild(defs);
    }

    _marker(id, pathClass) {
        const svgNs = 'http://www.w3.org/2000/svg';
        const marker = document.createElementNS(svgNs, 'marker');
        marker.id = id;
        marker.setAttribute('markerWidth', '8');
        marker.setAttribute('markerHeight', '8');
        marker.setAttribute('refX', '7');
        marker.setAttribute('refY', '4');
        marker.setAttribute('orient', 'auto');
        const path = document.createElementNS(svgNs, 'path');
        path.setAttribute('d', 'M0,0 L8,4 L0,8 Z');
        path.setAttribute('class', pathClass);
        marker.appendChild(path);
        return marker;
    }

    _exportSvg() {
        const pad = 32;
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        Object.values(this._positions).forEach((pos) => {
            minX = Math.min(minX, pos.x);
            minY = Math.min(minY, pos.y);
            maxX = Math.max(maxX, pos.x + NODE_W);
            maxY = Math.max(maxY, pos.y + NODE_H);
        });
        const width = maxX - minX + pad * 2;
        const height = maxY - minY + pad * 2;
        const edges = SERVICE_GRAPH.edges
            .map((edge) => {
                const color = edge.incident ? '#ea001e' : '#0176d3';
                return `<path d="${this._edgePath(edge)}" fill="none" stroke="${color}" stroke-width="2"/>`;
            })
            .join('');
        const nodes = SERVICE_GRAPH.nodes
            .map((node) => {
                const pos = this._positions[node.id];
                return `<g transform="translate(${pos.x} ${pos.y})">
  <rect width="${NODE_W}" height="${NODE_H}" rx="8" fill="#ffffff" stroke="${node.root ? '#0176d3' : '#c9c9c9'}"/>
  <text x="12" y="18" fill="#5c5c5c" font-size="12">${this._escape(node.typeLabel)}</text>
  <text x="12" y="36" fill="#181818" font-size="13" font-weight="600">${this._escape(node.name)}</text>
</g>`;
            })
            .join('');
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><g transform="translate(${pad - minX} ${pad - minY})">${edges}${nodes}</g></svg>`;
    }

    _escape(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }
}
