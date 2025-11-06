// Firebase configuration
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "your-messaging-sender-id",
    appId: "your-app-id"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Get Firebase services
const auth = firebase.auth();
const db = firebase.firestore();

// Auth state observer
auth.onAuthStateChanged((user) => {
    const protectedPages = ['dashboard.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (!user && protectedPages.includes(currentPage)) {
        // Redirect to login if trying to access protected pages while not logged in
        window.location.href = 'login.html';
    } else if (user && currentPage === 'login.html') {
        // Redirect to dashboard if already logged in
        window.location.href = 'dashboard.html';
    }
});

// Authentication functions
const loginUser = async (email, password) => {
    try {
        await auth.signInWithEmailAndPassword(email, password);
        window.location.href = 'dashboard.html';
    } catch (error) {
        throw new Error('Login gagal: ' + error.message);
    }
};

const logoutUser = async () => {
    try {
        await auth.signOut();
        window.location.href = 'login.html';
    } catch (error) {
        console.error('Logout error:', error);
    }
};

// Firestore functions
const addClient = async (clientData) => {
    try {
        await db.collection('clients').add({
            ...clientData,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'active'
        });
    } catch (error) {
        throw new Error('Gagal menambahkan klien: ' + error.message);
    }
};

const updateClient = async (clientId, data) => {
    try {
        await db.collection('clients').doc(clientId).update({
            ...data,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
    } catch (error) {
        throw new Error('Gagal mengupdate data klien: ' + error.message);
    }
};

const deleteClient = async (clientId) => {
    try {
        await db.collection('clients').doc(clientId).delete();
    } catch (error) {
        throw new Error('Gagal menghapus data klien: ' + error.message);
    }
};

// Real-time listeners
const initializeClientListener = (callback) => {
    return db.collection('clients')
        .orderBy('createdAt', 'desc')
        .onSnapshot((snapshot) => {
            const clients = [];
            snapshot.forEach((doc) => {
                clients.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            callback(clients);
        });
};

// Export functions for use in other files
window.codenesia = {
    loginUser,
    logoutUser,
    addClient,
    updateClient,
    deleteClient,
    initializeClientListener
};