document.addEventListener('DOMContentLoaded', () => {
    const number1Input = document.getElementById('number1');
    const number2Input = document.getElementById('number2');
    const calculateBtn = document.getElementById('btn-calculate');
    const resultSection = document.getElementById('result-section');
    const resultValue = document.getElementById('result-value');
    const resultFormula = document.getElementById('result-formula');
    const resultContent = document.querySelector('.result-content');

    calculateBtn.addEventListener('click', () => {
        // Validate inputs
        if (!number1Input.checkValidity() || !number2Input.checkValidity()) {
            // Trigger HTML validation tooltips if fields are empty
            number1Input.reportValidity();
            number2Input.reportValidity();
            return;
        }

        const val1 = parseFloat(number1Input.value);
        const val2 = parseFloat(number2Input.value);

        if (isNaN(val1) || isNaN(val2)) {
            return;
        }

        const sum = val1 + val2;

        // Format result nicely - prevent long decimals if not needed
        // e.g. 0.1 + 0.2 = 0.3 instead of 0.30000000000000004
        const formattedSum = parseFloat(sum.toFixed(10));
        const formattedVal1 = parseFloat(val1.toFixed(10));
        const formattedVal2 = parseFloat(val2.toFixed(10));

        // Display results
        resultValue.textContent = formattedSum;
        resultFormula.textContent = `${formattedVal1} + ${formattedVal2} = ${formattedSum}`;

        // Reveal the section if hidden
        if (resultSection.classList.contains('hidden')) {
            resultSection.classList.remove('hidden');
        } else {
            // Restart the slide-up animation for visual feedback if already shown
            resultContent.style.animation = 'none';
            void resultContent.offsetHeight; // Trigger reflow to restart animation
            resultContent.style.animation = null;
        }
    });

    // Handle pressing Enter inside input fields to calculate sum
    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            calculateBtn.click();
        }
    };

    number1Input.addEventListener('keypress', handleKeyPress);
    number2Input.addEventListener('keypress', handleKeyPress);
});

// Register Service Worker for PWA functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then((reg) => {
                console.log('[PWA] ServiceWorker registered successfully with scope:', reg.scope);
            })
            .catch((err) => {
                console.error('[PWA] ServiceWorker registration failed:', err);
            });
    });
}

