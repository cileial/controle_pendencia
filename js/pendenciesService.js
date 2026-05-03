// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyBT1FHsUbJLf2UoTQjp7jjjfTCbMcgRRLs",
    authDomain: "controle-pendencias-ab20e.firebaseapp.com",
    projectId: "controle-pendencias-ab20e",
    storageBucket: "controle-pendencias-ab20e.firebasestorage.app",
    messagingSenderId: "753018235270",
    appId: "1:753018235270:web:a9d50b32affffcc702e407",
    measurementId: "G-1WNTYS3B8N"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const collectionRef = db.collection('pendencies');

window.PendenciesService = {
    getAll: async () => {
        try {
            const snapshot = await collectionRef.orderBy('createdAt', 'desc').get();
            const pendencies = [];
            snapshot.forEach(doc => {
                pendencies.push({ id: doc.id, ...doc.data() });
            });
            return pendencies;
        } catch (error) {
            console.error("Error getting pendencies:", error);
            return [];
        }
    },

    save: async (pendency) => {
        try {
            if (pendency.id) {
                // Update
                const docRef = collectionRef.doc(pendency.id);
                // Remove id from the payload to avoid storing it redundantly inside the document
                const { id, ...updateData } = pendency;
                await docRef.update({
                    ...updateData,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            } else {
                // Create
                await collectionRef.add({
                    title: pendency.title,
                    description: pendency.description,
                    status: 'pending',
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
        } catch (error) {
            console.error("Error saving pendency:", error);
            throw error;
        }
    },

    delete: async (id) => {
        try {
            await collectionRef.doc(id).delete();
        } catch (error) {
            console.error("Error deleting pendency:", error);
            throw error;
        }
    },

    toggleStatus: async (id, currentStatus) => {
        try {
            const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';
            await collectionRef.doc(id).update({
                status: newStatus,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        } catch (error) {
            console.error("Error toggling status:", error);
            throw error;
        }
    }
};
