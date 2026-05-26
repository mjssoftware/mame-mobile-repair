class Modal {
    static create(options) {
        return new ModalInstance(options);
    }
}

class ModalInstance {
    constructor(options = {}) {
        this.options = {
            title: 'Modal',
            size: 'medium', // small, medium, large
            content: '',
            onConfirm: null,
            onCancel: null,
            ...options
        };
        
        this.element = null;
        this.createModal();
    }
    
    createModal() {
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal-container modal-${this.options.size}">
                    <div class="modal-header">
                        <h3>${this.options.title}</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        ${typeof this.options.content === 'string' ? this.options.content : ''}
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary modal-cancel">Cancel</button>
                        <button class="btn btn-primary modal-confirm">Confirm</button>
                    </div>
                </div>
            </div>
        `;
        
        const container = document.getElementById('modalContainer');
        container.innerHTML = modalHtml;
        
        this.element = container.querySelector('.modal-overlay');
        this.setupEventListeners();
        
        // If content is a function that returns HTML
        if (typeof this.options.content === 'function') {
            const body = this.element.querySelector('.modal-body');
            body.innerHTML = this.options.content();
        }
    }
    
    setupEventListeners() {
        const closeBtn = this.element.querySelector('.modal-close');
        const cancelBtn = this.element.querySelector('.modal-cancel');
        const confirmBtn = this.element.querySelector('.modal-confirm');
        const overlay = this.element;
        
        closeBtn.addEventListener('click', () => this.hide());
        cancelBtn.addEventListener('click', () => this.hide());
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) this.hide();
        });
        
        confirmBtn.addEventListener('click', async () => {
            if (this.options.onConfirm) {
                const form = this.element.querySelector('form');
                if (form) {
                    const formData = new FormData(form);
                    await this.options.onConfirm(formData);
                } else {
                    await this.options.onConfirm();
                }
            }
            this.hide();
        });
    }
    
    show() {
        this.element.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
    
    hide() {
        this.element.style.display = 'none';
        document.body.style.overflow = '';
        if (this.options.onCancel) {
            this.options.onCancel();
        }
    }
}

// Add Modal to global scope
window.Modal = Modal;