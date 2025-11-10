// Simpan sebagai app.js
window.addEventListener('load', () => {

    // --- PEMILIH ELEMEN UI ---
    const weightInput = document.getElementById('weight');
    const ageDaysInput = document.getElementById('age-days');
    const genderSelect = document.getElementById('gender');
    const dehydrationInput = document.getElementById('dehydration');
    const ongoingLossMlInput = document.getElementById('ongoing-loss-ml');
    const ongoingLossHoursInput = document.getElementById('ongoing-loss-hours');
    const calculateBtn = document.getElementById('calculate-btn');
    const resultsArea = document.getElementById('results-area');
    
    // Output UI
    const totalRateElem = document.getElementById('total-rate');
    const maintenanceRateElem = document.getElementById('maintenance-rate');
    const deficitRateElem = document.getElementById('deficit-rate');
    const ongoingLossRateElem = document.getElementById('ongoing-loss-rate');
    const fluidTypeElem = document.getElementById('fluid-type');
    const sodiumNeedsElem = document.getElementById('sodium-needs');
    const potassiumNeedsElem = document.getElementById('potassium-needs');

    // --- FUNGSI LOGIK PENGIRAAN ---

    /**
     * LOGIK 1: Kira Kadar Penyelenggaraan (ml/jam)
     * Memutuskan antara logik Neonat atau Pediatrik.
     */
    function calculateMaintenance(weight, ageInDays, gender) {
        if (ageInDays <= 28) {
            // Logik Neonat
            return calculateNeonatalMaintenance(weight, ageInDays);
        } else {
            // Logik Pediatrik (Kanak-kanak)
            return calculatePediatricMaintenance(weight, gender);
        }
    }

    /**
     * LOGIK 1A: Penyelenggaraan Pediatrik (Holliday-Segar Harian)
     * Menggunakan formula 100/50/20 seperti dalam dokumen anda.
     */
    function calculatePediatricMaintenance(weight, gender) {
        let totalDailyFluid = 0;

        if (weight <= 10) {
            totalDailyFluid = weight * 100;
        } else if (weight <= 20) {
            totalDailyFluid = (10 * 100) + ((weight - 10) * 50);
        } else {
            totalDailyFluid = (10 * 100) + (10 * 50) + ((weight - 20) * 20);
        }

        // Gunakan Had Maksimum Harian
        const maxLimit = (gender === 'male') ? 2500 : 2000;
        if (totalDailyFluid > maxLimit) {
            totalDailyFluid = maxLimit;
        }

        // Kembalikan kadar per jam
        return totalDailyFluid / 24;
    }

    /**
     * LOGIK 1B: Penyelenggaraan Neonat (Empirikal)
     * Menggunakan formula ml/kg/hari berdasarkan umur.
     */
    function calculateNeonatalMaintenance(weight, ageInDays) {
        let dailyRatePerKg = 0;

        if (ageInDays < 1) dailyRatePerKg = 60;       // 0-24 jam
        else if (ageInDays < 2) dailyRatePerKg = 90;  // 24-48 jam
        else if (ageInDays < 3) dailyRatePerKg = 120; // 48-72 jam
        else dailyRatePerKg = 150;                    // >72 jam

        // (Nota: Logik pramatang 20ml/kg/hari lebih kompleks dan tidak disertakan di sini)
        const totalDailyFluid = weight * dailyRatePerKg;
        
        // Kembalikan kadar per jam
        return totalDailyFluid / 24;
    }

    /**
     * LOGIK 2: Kira Kadar Penggantian Defisit (ml/jam)
     * Mengandaikan penggantian selama 24 jam.
     */
    function calculateDeficitRate(weight, percentDehydration) {
        if (percentDehydration <= 0) return 0;
        
        // Defisit (ml) = % dehidrasi / 100 * berat (kg) * 1000
        const totalDeficitMl = (percentDehydration / 100) * weight * 1000;

        // Kadar (ml/jam) jika diganti selama 24 jam
        return totalDeficitMl / 24;
    }

    /**
     * LOGIK 3: Kira Kadar Kehilangan Berterusan (ml/jam)
     */
    function calculateOngoingLossRate(lossMl, lossHours) {
        if (lossMl <= 0 || lossHours <= 0) return 0;

        // Ganti kehilangan dalam tempoh yang sama
        return lossMl / lossHours;
    }

    /**
     * LOGIK 4: Kira Anggaran Elektrolit Harian (mmol/hari)
     */
    function calculateElectrolytes(weight, ageInDays) {
        let sodiumNeeds = 0;
        let potassiumNeeds = 0;
        const isNeonate = ageInDays <= 28;

        // Anggaran purata berdasarkan dokumen
        if (isNeonate) {
            // Neonat: 2-3 Na+, 2-3 K+ (Bayi cukup bulan)
            sodiumNeeds = weight * 2.5; // Purata 2.5
            potassiumNeeds = weight * 2.5; // Purata 2.5
        } else {
            // Kanak-kanak: 2-3 Na+, 1-2 K+
            sodiumNeeds = weight * 2.5; // Purata 2.5
            potassiumNeeds = weight * 1.5; // Purata 1.5
        }
        
        return {
            sodium: `${sodiumNeeds.toFixed(1)} mmol/hari`,
            potassium: `${potassiumNeeds.toFixed(1)} mmol/hari`
        };
    }

    /**
     * LOGIK 5: Cadangkan Jenis Cecair
     */
    function recommendFluid(hasDeficit, hasLosses, isNeonate, riskFactors) {
        // (riskFactors tidak digunakan dalam logik mudah ini, tetapi penting secara klinikal)
        
        if (hasDeficit || hasLosses) {
            return "Cecair Resusitasi/Defisit: Gunakan Larutan Isotonik (cth., 0.9% Saline)";
        }
        if (isNeonate) {
            return "Cecair Neonat: (cth., 10% Dextrose ± Elektrolit, mengikut protokol)";
        }
        return "Cecair Penyelenggaraan: (cth., 0.9% Saline + 5% Glukosa ± K+)";
    }

    // --- FUNGSI UTAMA "HANDLER" ---
    
    function handleCalculation() {
        // 1. Dapatkan dan Sahkan Input
        const weight = parseFloat(weightInput.value);
        const ageInDays = parseInt(ageDaysInput.value, 10);
        const gender = genderSelect.value;
        const dehydration = parseFloat(dehydrationInput.value) || 0;
        const ongoingLossMl = parseFloat(ongoingLossMlInput.value) || 0;
        const ongoingLossHours = parseFloat(ongoingLossHoursInput.value) || 4;

        if (isNaN(weight) || weight <= 0 || isNaN(ageInDays) || ageInDays < 0) {
            alert("Sila masukkan Berat dan Umur yang sah.");
            return;
        }

        // 2. Lakukan Semua Pengiraan
        const maintenanceRate = calculateMaintenance(weight, ageInDays, gender);
        const deficitRate = calculateDeficitRate(weight, dehydration);
        const ongoingLossRate = calculateOngoingLossRate(ongoingLossMl, ongoingLossHours);
        const totalRate = maintenanceRate + deficitRate + ongoingLossRate;
        
        const electrolytes = calculateElectrolytes(weight, ageInDays);
        const fluidType = recommendFluid(deficitRate > 0, ongoingLossRate > 0, ageInDays <= 28);

        // 3. Paparkan Hasil pada UI
        totalRateElem.textContent = `${totalRate.toFixed(1)} ml/jam`;
        maintenanceRateElem.textContent = `${maintenanceRate.toFixed(1)} ml/jam`;
        deficitRateElem.textContent = `${deficitRate.toFixed(1)} ml/jam`;
        ongoingLossRateElem.textContent = `${ongoingLossRate.toFixed(1)} ml/jam`;
        
        fluidTypeElem.textContent = fluidType;
        sodiumNeedsElem.textContent = electrolytes.sodium;
        potassiumNeedsElem.textContent = electrolytes.potassium;
        
        // Tunjukkan bahagian hasil
        resultsArea.classList.remove('hidden');
    }

    // --- SAMBUNGKAN EVENT LISTENER ---
    calculateBtn.addEventListener('click', handleCalculation);

});