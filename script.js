// Menunggu hingga seluruh dokumen HTML dimuat
document.addEventListener('DOMContentLoaded', () => {

    // Seleksi Elemen DOM
    const weightInput = document.getElementById('weight');
    const activitySelect = document.getElementById('activity');
    const setTargetBtn = document.getElementById('setTargetBtn');
    const targetDisplay = document.getElementById('targetDisplay');
    const targetAmountDisplay = document.getElementById('targetAmountDisplay');
    
    const waterLevel = document.getElementById('waterLevel');
    const currentIntakeDisplay = document.getElementById('currentIntakeDisplay');
    const percentageDisplay = document.getElementById('percentageDisplay');
    const congratsMessage = document.getElementById('congratsMessage');

    const containerButtons = document.querySelector('.container-buttons');
    const customAmountInput = document.getElementById('customAmount');
    const addWaterBtn = document.getElementById('addWaterBtn');
    const resetBtn = document.getElementById('resetBtn');

    const nightModeToggle = document.getElementById('nightMode');
    const body = document.body;

    // Variabel State Aplikasi
    let dailyTarget = 2500;
    let currentIntake = 0;

    // --- Fungsi Utama ---

    /**
     * Menghitung target harian berdasarkan berat badan dan aktivitas.
     */
    function calculateTarget() {
        const weight = parseFloat(weightInput.value);
        const activity = activitySelect.value;
        
        if (isNaN(weight) || weight < 10) {
            alert("Masukkan berat badan yang valid.");
            return;
        }

        // Formula dasar: 30-35ml per kg berat badan
        let baseTarget = weight * 33;

        // Penyesuaian berdasarkan aktivitas
        switch (activity) {
            case 'light':
                baseTarget += 300;
                break;
            case 'moderate':
                baseTarget += 500;
                break;
            case 'active':
                baseTarget += 750;
                break;
            case 'sedentary':
            default:
                // Tidak ada tambahan
                break;
        }

        // Bulatkan ke 50ml terdekat
        dailyTarget = Math.round(baseTarget / 50) * 50;
        
        updateUI();
        saveState();
    }

    /**
     * Menambah jumlah air ke asupan harian.
     * @param {number} amount - Jumlah air (ml) yang ditambahkan.
     */
    function addWater(amount) {
        if (isNaN(amount) || amount <= 0) return;

        currentIntake += amount;
        updateUI();
        saveState();
    }

    /**
     * Mereset asupan harian menjadi 0.
     */
    function resetDailyIntake() {
        if (confirm("Anda yakin ingin mereset asupan hari ini?")) {
            currentIntake = 0;
            updateUI();
            saveState();
        }
    }

    /**
     * Memperbarui semua elemen UI berdasarkan state saat ini.
     */
    function updateUI() {
        // Update teks target
        targetDisplay.textContent = `Target Harian: ${dailyTarget} ml`;
        targetAmountDisplay.textContent = `${dailyTarget} ml`;

        // Update teks asupan saat ini
        currentIntakeDisplay.textContent = `${currentIntake} ml`;

        // Hitung dan update persentase
        let percentage = 0;
        if (dailyTarget > 0) {
            percentage = (currentIntake / dailyTarget) * 100;
        }

        percentageDisplay.textContent = `${Math.round(percentage)}% Tercapai`;

        // Update visual level air (cap di 100%)
        const visualPercentage = Math.min(percentage, 100);
        waterLevel.style.height = `${visualPercentage}%`;

        // Tampilkan pesan selamat jika target tercapai
        if (percentage >= 100) {
            congratsMessage.style.display = 'block';
        } else {
            congratsMessage.style.display = 'none';
        }
    }

    /**
     * Mengatur mode malam (Night Mode).
     */
    function toggleNightMode() {
        if (nightModeToggle.checked) {
            body.classList.add('night-mode');
            localStorage.setItem('akuamateNightMode', 'true');
        } else {
            body.classList.remove('night-mode');
            localStorage.setItem('akuamateNightMode', 'false');
        }
    }


    // --- Penyimpanan Data (LocalStorage) ---

    /**
     * Menyimpan state aplikasi ke LocalStorage.
     */
    function saveState() {
        const today = new Date().toISOString().split('T')[0]; // Format YYYY-MM-DD
        
        const appState = {
            date: today,
            target: dailyTarget,
            intake: currentIntake,
            weight: weightInput.value,
            activity: activitySelect.value
        };

        localStorage.setItem('akuamateState', JSON.stringify(appState));
    }

    /**
     * Memuat state aplikasi dari LocalStorage saat halaman dibuka.
     */
    function loadState() {
        // Memuat Mode Malam
        const nightModeSaved = localStorage.getItem('akuamateNightMode');
        if (nightModeSaved === 'true') {
            nightModeToggle.checked = true;
            body.classList.add('night-mode');
        }

        // Memuat Data Hidrasi
        const savedState = localStorage.getItem('akuamateState');
        if (savedState) {
            const appState = JSON.parse(savedState);
            const today = new Date().toISOString().split('T')[0];

            // Cek apakah data tersimpan adalah data hari ini
            if (appState.date === today) {
                // Jika ya, muat data
                dailyTarget = appState.target || 2500;
                currentIntake = appState.intake || 0;
            } else {
                // Jika tidak (hari baru), reset asupan tapi pertahankan target
                dailyTarget = appState.target || 2500;
                currentIntake = 0; // Reset asupan untuk hari baru
            }

            // Muat pengaturan pengguna
            weightInput.value = appState.weight || 60;
            activitySelect.value = appState.activity || 'sedentary';

        }
        
        // Selalu perbarui UI saat memuat
        updateUI();
    }


    // --- Event Listeners ---

    // Tombol Atur Target
    setTargetBtn.addEventListener('click', calculateTarget);

    // Tombol Tambah Air Kustom
    addWaterBtn.addEventListener('click', () => {
        const amount = parseInt(customAmountInput.value, 10);
        addWater(amount);
        customAmountInput.value = ''; // Kosongkan input
    });

    // Tombol Cepat (Gelas, Cangkir, Botol) - Menggunakan Event Delegation
    containerButtons.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
            const amount = parseInt(e.target.dataset.amount, 10);
            addWater(amount);
        }
    });

    // Tombol Reset
    resetBtn.addEventListener('click', resetDailyIntake);

    // Toggle Mode Malam
    nightModeToggle.addEventListener('change', toggleNightMode);


    // --- Inisialisasi ---
    loadState(); // Muat data saat aplikasi pertama kali dijalankan

});