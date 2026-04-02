let colorsData = [];
let currentFocus = -1;

async function loadColors() {
    const url = chrome.runtime.getURL('colornames.csv');
    const response = await fetch(url);
    const text = await response.text();

    const lines = text.split('\n');
    for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;

        const match = lines[i].split(",");
        if (match) {
            const name = match[0];
            const hex = match[1];
            const bestOf = match[2] == "x"
            colorsData.push({ name, hex });
        }
    }
}

function setActiveToOptionInFocus(items) {
    if (!items) return false;
    items.forEach(item => item.classList.remove('active'));
    if (currentFocus >= items.length) currentFocus = 0;
    if (currentFocus < 0) currentFocus = items.length - 1;
    items[currentFocus].classList.add('active');
    items[currentFocus].scrollIntoView({ block: 'nearest' });
}

function initAutocomplete() {
    const inputElement = Array.from(document.querySelectorAll('input.color-input'))
        .find(el => el.getClientRects().length > 0);

    const confirmButton = Array.from(document.getElementsByTagName("button"))
        .find((b) => b.innerText == "Test Color!")

    if (inputElement.dataset.autocompleteInit) return;
    inputElement.dataset.autocompleteInit = "true";

    const dropdown = document.createElement('div');
    dropdown.className = 'autocomplete-dropdown';
    document.body.appendChild(dropdown);

    function updatePosition() {
        const rect = inputElement.getBoundingClientRect();
        dropdown.style.position = 'absolute';
        dropdown.style.top = `${rect.bottom + window.scrollY}px`;
        dropdown.style.left = `${rect.left + window.scrollX}px`;
        dropdown.style.width = `${rect.width}px`;
    }

    inputElement.addEventListener('input', function (event) {
        const val = event.target.value;
        dropdown.innerHTML = '';
        currentFocus = -1;

        if (!val) {
            dropdown.style.display = 'none';
            return;
        }

        const matches = colorsData.filter(color =>
            color.name.toLowerCase().includes(val.toLowerCase())
        ).slice(0, 50);

        if (matches.length === 0) {
            dropdown.style.display = 'none';
            return;
        }

        updatePosition()
        dropdown.style.display = 'block';

        matches.forEach(color => {
            const item = document.createElement('div');
            item.className = 'autocomplete-item';

            item.innerHTML = `
                <div class="color-preview" style="background-color: ${color.hex};"></div>
                <span>${color.name}</span>
            `;

            item.addEventListener('click', function () {
                inputElement.value = color.name
                dropdown.style.display = 'none';
                inputElement.focus();
                inputElement.dispatchEvent(new Event('input', { bubbles: true }));
            });

            dropdown.appendChild(item);
        });

    }, true);



    inputElement.addEventListener('input', function (event) {
        let items = dropdown.querySelectorAll('.autocomplete-item');
        if (!items.length) return;

        if (event.key === 'ArrowDown') {
            currentFocus++;
            setActiveToOptionInFocus(items);
        } else if (event.key === 'ArrowUp') {
            currentFocus--;
            setActiveToOptionInFocus(items);
        } else if (event.key === 'Enter') {
            if (currentFocus > -1) {
                event.preventDefault();
                items[currentFocus].click();
            }
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && !confirmButton.disabled) {
            dropdown.style.display = 'none';
        }
    }, {capture: true});

    document.addEventListener('click', function (e) {
        if (e.target !== inputElement && e.target !== dropdown) {
            dropdown.style.display = 'none';
        }
    });
}

console.log("Colordle-Autocomplete: starting...");

loadColors().then(() => {
    initAutocomplete();
    console.log("Colordle-Autocomplete: completed");
});

