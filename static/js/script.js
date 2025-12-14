document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('prediction-form');
    const resultCard = document.getElementById('result-card');
    const resultSection = document.getElementById('result-section');
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Ambil nilai dari form
        const formData = {
            fixed_acidity: document.getElementById('fixed_acidity').value,
            volatile_acidity: document.getElementById('volatile_acidity').value,
            citric_acid: document.getElementById('citric_acid').value,
            residual_sugar: document.getElementById('residual_sugar').value,
            chlorides: document.getElementById('chlorides').value,
            free_sulfur_dioxide: document.getElementById('free_sulfur_dioxide').value,
            total_sulfur_dioxide: document.getElementById('total_sulfur_dioxide').value,
            density: document.getElementById('density').value,
            pH: document.getElementById('pH').value,
            sulphates: document.getElementById('sulphates').value,
            alcohol: document.getElementById('alcohol').value
        };
        
        // Validasi input
        const isValid = validateInput(formData);
        if (!isValid) return;
        
        // Tampilkan loading state
        showLoadingState();
        
        try {
            // Kirim request ke backend
            const response = await fetch('/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams(formData)
            });
            
            const result = await response.json();
            
            if (response.ok) {
                displayResult(result);
                scrollToResult();
            } else {
                showError(result.error || 'Terjadi kesalahan pada server');
            }
        } catch (error) {
            showError('Koneksi gagal. Pastikan server berjalan.');
            console.error('Error:', error);
        }
    });
    
    function validateInput(data) {
        for (const [key, value] of Object.entries(data)) {
            const numValue = parseFloat(value);
            
            // Cek apakah input kosong atau bukan angka
            if (isNaN(numValue)) {
                alert(`Input tidak valid untuk ${getLabelName(key)}. Harap masukkan angka.`);
                return false;
            }
            
            // Validasi rentang berdasarkan dataset
            const validationRules = {
                fixed_acidity: [4.6, 15.9],
                volatile_acidity: [0.12, 1.58],
                citric_acid: [0.0, 1.0],
                residual_sugar: [0.9, 15.5],
                chlorides: [0.012, 0.611],
                free_sulfur_dioxide: [1, 72],
                total_sulfur_dioxide: [6, 289],
                density: [0.99007, 1.00369],
                pH: [2.74, 4.01],
                sulphates: [0.33, 2.00],
                alcohol: [8.4, 14.9]
            };
            
            if (validationRules[key]) {
                const [min, max] = validationRules[key];
                if (numValue < min || numValue > max) {
                    alert(`${getLabelName(key)} harus antara ${min} dan ${max}. Nilai Anda: ${numValue}`);
                    return false;
                }
            }
        }
        return true;
    }
    
    function getLabelName(field) {
        const labels = {
            'fixed_acidity': 'Kadar Asam Tetap',
            'volatile_acidity': 'Kadar Asam Volatile',
            'citric_acid': 'Kadar Asam Sitrat',
            'residual_sugar': 'Gula Residual',
            'chlorides': 'Kadar Klorida',
            'free_sulfur_dioxide': 'Belerang Dioksida Bebas',
            'total_sulfur_dioxide': 'Total Belerang Dioksida',
            'density': 'Densitas',
            'pH': 'Tingkat pH',
            'sulphates': 'Kadar Sulfat',
            'alcohol': 'Kadar Alkohol'
        };
        return labels[field] || field;
    }
    
    function showLoadingState() {
        resultCard.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <p>Memprediksi kualitas anggur...</p>
            </div>
        `;
        resultCard.style.minHeight = '300px';
    }
    
    function displayResult(result) {
        // Tentukan kelas warna berdasarkan kualitas
        const qualityClasses = {
            3: 'quality-3',
            4: 'quality-4',
            5: 'quality-5',
            6: 'quality-6',
            7: 'quality-7',
            8: 'quality-8'
        };
        
        const qualityClass = qualityClasses[result.quality_score] || 'quality-5';
        
        // Format features untuk ditampilkan
        const featuresHTML = result.features.map((value, index) => {
            const featureNames = [
                'Kadar Asam Tetap', 'Kadar Asam Volatile', 'Kadar Asam Sitrat',
                'Gula Residual', 'Kadar Klorida', 'Belerang Dioksida Bebas',
                'Total Belerang Dioksida', 'Densitas', 'Tingkat pH',
                'Kadar Sulfat', 'Kadar Alkohol'
            ];
            
            return `
                <div class="feature-item">
                    <span class="feature-name">${featureNames[index]}</span>
                    <span class="feature-value">${parseFloat(value).toFixed(3)}</span>
                </div>
            `;
        }).join('');
        
        resultCard.innerHTML = `
            <div class="result-content">
                <div class="quality-badge ${qualityClass}">
                    Kualitas ${result.quality_score}
                </div>
                <div class="quality-score">${result.quality_score}</div>
                <div class="quality-desc">${result.quality_desc}</div>
                
                <div class="features-list">
                    <h3><i class="fas fa-list"></i> Komposisi yang Dimasukkan:</h3>
                    ${featuresHTML}
                </div>
            </div>
        `;
    }
    
    function showError(message) {
        resultCard.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Terjadi Kesalahan</h3>
                <p>${message}</p>
                <button onclick="resetResult()">Coba Lagi</button>
            </div>
        `;
    }
    
    function resetResult() {
        resultCard.innerHTML = `
            <div class="result-placeholder">
                <i class="fas fa-wine-glass"></i>
                <p>Masukkan komposisi kimia dan klik "Prediksi Kualitas" untuk melihat hasil</p>
            </div>
        `;
    }
    
    function scrollToResult() {
        resultSection.scrollIntoView({ behavior: 'smooth' });
    }
});