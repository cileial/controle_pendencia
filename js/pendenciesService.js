const STORAGE_KEY = '@pendencies:data';

window.PendenciesService = {
    getAll: () => {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error reading from localStorage', error);
            return [];
        }
    },

    save: (pendency) => {
        const pendencies = PendenciesService.getAll();
        
        if (pendency.id) {
            // Update
            const index = pendencies.findIndex(p => p.id === pendency.id);
            if (index !== -1) {
                pendencies[index] = { ...pendencies[index], ...pendency, updatedAt: new Date().toISOString() };
            }
        } else {
            // Create
            const newPendency = {
                ...pendency,
                id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
                status: 'pending',
                createdAt: new Date().toISOString()
            };
            pendencies.unshift(newPendency); // Add to the beginning
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(pendencies));
    },

    delete: (id) => {
        const pendencies = PendenciesService.getAll();
        const filtered = pendencies.filter(p => p.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    },

    toggleStatus: (id) => {
        const pendencies = PendenciesService.getAll();
        const index = pendencies.findIndex(p => p.id === id);
        
        if (index !== -1) {
            const currentStatus = pendencies[index].status;
            pendencies[index].status = currentStatus === 'pending' ? 'completed' : 'pending';
            pendencies[index].updatedAt = new Date().toISOString();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(pendencies));
        }
    }
};
