document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const btnNewPendency = document.getElementById('btn-new-pendency');
    const modal = document.getElementById('pendency-modal');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCancelModal = document.getElementById('btn-cancel-modal');
    const form = document.getElementById('pendency-form');
    const grid = document.getElementById('pendency-grid');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // Form Elements
    const inputId = document.getElementById('pendency-id');
    const inputTitle = document.getElementById('pendency-title');
    const inputDesc = document.getElementById('pendency-description');
    const modalTitle = document.getElementById('modal-title');
    const btnSubmit = form.querySelector('button[type="submit"]');

    let currentFilter = 'all';

    // Initialize
    renderPendencies();

    // Event Listeners
    btnNewPendency.addEventListener('click', () => openModal());
    btnCloseModal.addEventListener('click', closeModal);
    btnCancelModal.addEventListener('click', closeModal);
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        savePendency();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            renderPendencies();
        });
    });

    // Functions
    function openModal(pendency = null) {
        modal.classList.add('active');
        if (pendency && pendency.id) {
            modalTitle.textContent = 'Editar Pendência';
            inputId.value = pendency.id;
            inputTitle.value = pendency.title;
            inputDesc.value = pendency.description;
        } else {
            modalTitle.textContent = 'Nova Pendência';
            form.reset();
            inputId.value = '';
        }
    }

    function closeModal() {
        modal.classList.remove('active');
        form.reset();
        btnSubmit.disabled = false;
        btnSubmit.textContent = 'Salvar';
    }

    async function savePendency() {
        const title = inputTitle.value.trim();
        const description = inputDesc.value.trim();
        const id = inputId.value;

        if (!title || !description) return;

        btnSubmit.disabled = true;
        btnSubmit.textContent = 'Salvando...';

        try {
            await window.PendenciesService.save({
                id: id || undefined,
                title,
                description
            });
            closeModal();
            renderPendencies();
        } catch (error) {
            alert("Erro ao salvar pendência na nuvem.");
            btnSubmit.disabled = false;
            btnSubmit.textContent = 'Salvar';
        }
    }

    async function renderPendencies() {
        grid.innerHTML = '<div class="empty-state"><h3>Carregando...</h3></div>';

        let pendencies = await window.PendenciesService.getAll();
        
        // Apply filter locally
        if (currentFilter !== 'all') {
            pendencies = pendencies.filter(p => p.status === currentFilter);
        }

        grid.innerHTML = '';

        if (pendencies.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                    <h3>Nenhuma pendência encontrada</h3>
                    <p>Você não tem pendências ${currentFilter === 'all' ? 'cadastradas' : 'nesta categoria'}.</p>
                </div>
            `;
            return;
        }

        pendencies.forEach(pendency => {
            const card = document.createElement('div');
            card.className = 'card';
            
            const isCompleted = pendency.status === 'completed';
            
            card.innerHTML = `
                <div class="card-header">
                    <h3 class="card-title ${isCompleted ? 'completed' : ''}">${escapeHTML(pendency.title)}</h3>
                    <div class="card-actions">
                        <button class="btn-icon edit-btn" aria-label="Editar">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                        </button>
                        <button class="btn-icon danger delete-btn" aria-label="Excluir">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                </div>
                <div class="card-desc">${escapeHTML(pendency.description)}</div>
                <div class="card-footer">
                    <span class="status-badge ${pendency.status}">
                        ${isCompleted ? 'Concluída' : 'Pendente'}
                    </span>
                    <button class="btn btn-secondary toggle-status-btn" style="padding: 0.5rem 1rem; font-size: 0.85rem;">
                        ${isCompleted ? 'Desmarcar' : 'Concluir'}
                    </button>
                </div>
            `;

            // Add event listeners to buttons
            card.querySelector('.edit-btn').addEventListener('click', () => openModal(pendency));
            
            card.querySelector('.delete-btn').addEventListener('click', async (e) => {
                if (confirm('Tem certeza que deseja excluir esta pendência?')) {
                    const btn = e.currentTarget;
                    btn.style.opacity = '0.5';
                    try {
                        await window.PendenciesService.delete(pendency.id);
                        renderPendencies();
                    } catch(err) {
                        alert("Erro ao deletar");
                        btn.style.opacity = '1';
                    }
                }
            });
            
            card.querySelector('.toggle-status-btn').addEventListener('click', async (e) => {
                const btn = e.currentTarget;
                btn.disabled = true;
                btn.textContent = '...';
                try {
                    await window.PendenciesService.toggleStatus(pendency.id, pendency.status);
                    renderPendencies();
                } catch(err) {
                    alert("Erro ao atualizar status");
                    btn.disabled = false;
                    btn.textContent = isCompleted ? 'Desmarcar' : 'Concluir';
                }
            });

            grid.appendChild(card);
        });
    }

    // Helper to prevent XSS
    function escapeHTML(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
