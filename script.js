// script.js

let currentStep = 1;
const totalSteps = 3;

// Navigation Logic
function nextStep(step) {
    if (validateStep(step)) {
        // Hide current step
        document.getElementById(`step-${step}`).classList.remove('active');

        // Update Step Counter
        currentStep++;

        // Show next step
        document.getElementById(`step-${currentStep}`).classList.add('active');
        updateProgressBar();
    }
}

function prevStep(step) {
    document.getElementById(`step-${step}`).classList.remove('active');
    currentStep--;
    document.getElementById(`step-${currentStep}`).classList.add('active');
    updateProgressBar();
}

function updateProgressBar() {
    const progress = ((currentStep - 1) / (totalSteps)) * 100; // Finish at step 3 submit
    const bar = document.getElementById('progress-bar-fill');
    // For visual appeal, if we are at step 1, 33%, step 2 66%, etc.
    // Or just Map 1->33%, 2->66%, 3->100%
    const percentage = (currentStep / totalSteps) * 100;
    bar.style.width = `${percentage}%`;

    // Update step indicators
    for (let i = 1; i <= totalSteps; i++) {
        const dot = document.getElementById(`step-dot-${i}`);
        if (i <= currentStep) {
            dot.classList.add('bg-blue-600', 'text-white');
            dot.classList.remove('bg-gray-200', 'text-gray-500');
        } else {
            dot.classList.remove('bg-blue-600', 'text-white');
            dot.classList.add('bg-gray-200', 'text-gray-500');
        }
    }
}

function validateStep(step) {
    let isValid = true;
    const currentStepEl = document.getElementById(`step-${step}`);
    const inputs = currentStepEl.querySelectorAll('input[required], select[required]');

    inputs.forEach(input => {
        if (!input.value) {
            isValid = false;
            input.classList.add('border-red-500');
            // Remove error class on focus
            input.addEventListener('input', () => input.classList.remove('border-red-500'));
        }
    });

    if (!isValid) {
        alert("Please fill in all required fields.");
    }
    return isValid;
}

// Form Submission
document.getElementById('health-form').addEventListener('submit', async function (event) {
    event.preventDefault();

    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.getElementById('btn-text');
    const btnLoader = document.getElementById('btn-loader');

    // Loading State
    submitBtn.disabled = true;
    btnText.classList.add('hidden');
    btnLoader.classList.remove('hidden');

    // Collect Data
    const userProfile = {
        birth_year: parseInt(document.getElementById('birth_year').value),
        gender: document.getElementById('gender').value,
        height_m: parseFloat(document.getElementById('height_cm').value) / 100,
        weight_kg: parseFloat(document.getElementById('weight_kg').value),
        activity_level: document.getElementById('activity_level').value,
        medical_history: {
            has_diabetes: document.getElementById('has_diabetes').checked,
            has_hypertension: document.getElementById('has_hypertension').checked,
        },
        lifestyle: {
            is_smoker: document.querySelector('input[name="is_smoker"]:checked').value === 'yes',
            sleep_hours: parseInt(document.getElementById('sleep_hours').value),
            stress_level: document.getElementById('stress_level').value,
        }
    };

    try {
        const response = await fetch('http://127.0.0.1:5000/generate-plan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userProfile),
        });

        if (!response.ok) throw new Error('Network response was not ok');

        const recommendations = await response.json();
        displayResults(recommendations);

    } catch (error) {
        console.error('Error:', error);
        alert('Failed to generate plan. Please ensure the backend is running.');
    } finally {
        submitBtn.disabled = false;
        btnText.classList.remove('hidden');
        btnLoader.classList.add('hidden');
    }
});

function displayResults(data) {
    // Hide Form, Show Results
    document.getElementById('wizard-container').classList.add('hidden');
    document.getElementById('results-container').classList.remove('hidden');

    const container = document.getElementById('results-grid');
    container.innerHTML = '';

    const icons = {
        "Fitness Plan": 'runner', // Placeholder for logic if needed, using emojis below
        "Dietary Advice": 'apple',
        "Preventive Screenings": 'activity',
        "Lifestyle Advice": 'moon'
    };

    // Helper to map category to Emoji
    const getEmoji = (cat) => {
        if (cat.includes('Fitness')) return '🏃';
        if (cat.includes('Diet')) return '🥗';
        if (cat.includes('Screening')) return '🩺';
        if (cat.includes('Lifestyle')) return '🧘';
        return '📋';
    };

    for (const [category, items] of Object.entries(data)) {
        const card = document.createElement('div');
        card.className = "bg-white/80 p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow";

        let listHtml = `<ul class="space-y-3">`;
        items.forEach(item => {
            listHtml += `<li class="flex items-start text-slate-600">
                <span class="mr-2 mt-1 text-blue-500">•</span>
                <span>${item}</span>
            </li>`;
        });
        listHtml += `</ul>`;

        card.innerHTML = `
            <div class="flex items-center mb-4">
                <span class="text-3xl mr-3 bg-blue-50 p-2 rounded-lg">${getEmoji(category)}</span>
                <h3 class="text-xl font-bold text-slate-800">${category}</h3>
            </div>
            ${listHtml}
        `;
        container.appendChild(card);
    }

    // Smooth scroll
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// PDF Generation
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Your Personalized Health Plan", 20, 20);

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);

    let yPos = 40;

    const resultsGrid = document.getElementById('results-grid');
    // This is a simplified text extraction. For production, traversing the data object is better.
    // However, since we have the data object in 'displayResults'... 
    // Ideally we store 'currentRecommendations' in a global variable.

    // For now, let's just grab text from the DOM for simplicity in this demo scope
    const cards = resultsGrid.children;

    for (let card of cards) {
        if (yPos > 270) { doc.addPage(); yPos = 20; }

        const title = card.querySelector('h3').innerText;
        const items = card.querySelectorAll('li span:last-child');

        doc.setFont("helvetica", "bold");
        doc.setTextColor(37, 99, 235); // Blue
        doc.text(title, 20, yPos);
        yPos += 10;

        doc.setFont("helvetica", "normal");
        doc.setTextColor(50, 50, 50); // Dark Gray

        items.forEach(item => {
            const text = item.innerText;
            const splitText = doc.splitTextToSize(text, 170);

            if (yPos + splitText.length * 7 > 280) {
                doc.addPage();
                yPos = 20;
            }

            doc.text(splitText, 25, yPos);
            yPos += (splitText.length * 7) + 3;
        });

        yPos += 10; // Spacing between categories
    }

    doc.save("My-Health-Plan.pdf");
}
