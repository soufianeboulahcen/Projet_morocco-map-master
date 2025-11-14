// index.js

// Global variables
let hospitalsData = [];
let regionsData = null;
let filteredData = [];
let currentFilters = {
    region: '',
    types: [],
    search: ''
};

// Hospital types configuration
const hospitalTypes = {
    'HP': { name: 'Hôpital Provincial/Préfectoral', color: '#3b82f6' },
    'HR': { name: 'Hôpital Régional', color: '#10b981' },
    'HIR': { name: 'Hôpital Interrégional', color: '#f59e0b' },
    'HPr': { name: 'Hôpital de Proximité', color: '#8b5cf6' },
    'HPsyP': { name: 'Hôpital Psychiatrique Provincial', color: '#ef4444' },
    'HPsyR': { name: 'Hôpital Psychiatrique Régional', color: '#ec4899' },
    'CRO': { name: 'Centre Régional d\'Oncologie', color: '#06b6d4' },
    'CPU': { name: 'Centre Psychiatrique Universitaire', color: '#84cc16' },
    'CHD': { name: 'Centre d\'Hémodialyse', color: '#f97316' },
    'CJ': { name: 'Clinique du Jour', color: '#6366f1' }
};

// Morocco regions data
const moroccoRegions = [
    'Tanger-Tétouan-Al Hoceïma',
    'Oriental',
    'Fès-Meknès',
    'Rabat-Salé-Kénitra',
    'Béni Mellal-Khénifra',
    'Casablanca-Settat',
    'Marrakech-Safi',
    'Drâa-Tafilalet',
    'Souss-Massa',
    'Guelmim-Oued Noun',
    'Laâyoune-Sakia El Hamra',
    'Dakhla-Oued Ed-Dahab'
];

// Sample hospital data
const sampleHospitalsData = [
    { id: 1, name: 'Hôpital Mohammed V', region: 'Rabat-Salé-Kénitra', delegation: 'Rabat', type: 'HR', latitude: 34.0209, longitude: -6.8416 },
    { id: 2, name: 'CHU Ibn Rochd', region: 'Casablanca-Settat', delegation: 'Casablanca', type: 'HIR', latitude: 33.5731, longitude: -7.5898 },
    { id: 3, name: 'Hôpital Hassan II', region: 'Fès-Meknès', delegation: 'Fès', type: 'HR', latitude: 34.0181, longitude: -5.0078 },
    { id: 4, name: 'Centre Oncologique', region: 'Casablanca-Settat', delegation: 'Casablanca', type: 'CRO', latitude: 33.5731, longitude: -7.5898 },
    { id: 5, name: 'Hôpital Provincial Tanger', region: 'Tanger-Tétouan-Al Hoceïma', delegation: 'Tanger', type: 'HP', latitude: 35.7595, longitude: -5.8340 },
    { id: 6, name: 'Hôpital de Proximité Agadir', region: 'Souss-Massa', delegation: 'Agadir', type: 'HPr', latitude: 30.4278, longitude: -9.5981 },
    { id: 7, name: 'Centre Hémodialyse Meknès', region: 'Fès-Meknès', delegation: 'Meknès', type: 'CHD', latitude: 33.8935, longitude: -5.5473 },
    { id: 8, name: 'Hôpital Psychiatrique Salé', region: 'Rabat-Salé-Kénitra', delegation: 'Salé', type: 'HPsyP', latitude: 34.0531, longitude: -6.7985 },
    { id: 9, name: 'Clinique du Jour Marrakech', region: 'Marrakech-Safi', delegation: 'Marrakech', type: 'CJ', latitude: 31.6295, longitude: -7.9811 },
    { id: 10, name: 'Hôpital Régional Oujda', region: 'Oriental', delegation: 'Oujda', type: 'HR', latitude: 34.6814, longitude: -1.9086 }
];

// D3.js variables
let svg, projection, pathGenerator, regions, text;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    try {
        // Load data
        await loadData();

        // Initialize map
        initializeMap();

        // Initialize UI components
        initializeFilters();
        initializeStatistics();

        // Set up event listeners
        setupEventListeners();

        console.log('Application initialized successfully');
    } catch (error) {
        console.error('Error initializing app:', error);
        // Fallback to basic map initialization
        initializeBasicMap();
    }
}

async function loadData() {
    try {
        // In a real application, you would load from actual API endpoints
        hospitalsData = sampleHospitalsData;
        filteredData = [...hospitalsData];

        console.log('Data loaded successfully:', hospitalsData.length, 'hospitals');
    } catch (error) {
        console.error('Error loading data:', error);
        hospitalsData = sampleHospitalsData;
        filteredData = [...hospitalsData];
    }
}

function initializeMap() {
    const width = 800;
    const height = 600;

    // Set container width
    const container = document.querySelector('.container');
    if (container) {
        container.style.width = width + 'px';
    }

    // Create SVG
    svg = d3.select('svg')
        .attr("width", width)
        .attr("height", height);

    // Create info text element
    text = svg.append("text")
        .attr('y', 50)
        .attr('x', width - 20)
        .attr("text-anchor", "end")
        .style('font-size', '16px')
        .style('font-weight', 'bold')
        .style('fill', '#2c3e50')
        .style('pointer-events', 'none');

    // Load and display Morocco map
    d3.json('https://cdn.jsdelivr.net/npm/morocco-map/data/regions.json')
        .then(data => {
            regions = topojson.feature(data, data.objects.regions);

            // Create projection
            projection = d3.geoMercator().fitSize([width, height], regions);
            pathGenerator = d3.geoPath().projection(projection);

            // Draw regions
            svg.selectAll('path')
                .data(regions.features)
                .enter()
                .append('path')
                .attr('class', 'region')
                .attr('d', pathGenerator)
                .on('mouseover', function(event, d) {
                    // Highlight region
                    d3.select(this).style('fill', '#2980B9');

                    // Show region name in Arabic
                    text.text(d.properties['name:ar']);

                    // Show hospital count for this region
                    const regionHospitals = filteredData.filter(h =>
                        h.region === d.properties.name
                    );

                    if (regionHospitals.length > 0) {
                        showRegionTooltip(event, d.properties.name, regionHospitals.length);
                    }
                })
                .on('mouseout', function(d) {
                    // Reset region color
                    d3.select(this).style('fill', '#3498DB');

                    // Clear text
                    text.text("");

                    // Hide tooltip
                    hideTooltip();
                })
                .on('click', function(event, d) {
                    showRegionDetails(d.properties.name);
                });

            // Add hospital markers after a short delay to ensure map is rendered
            setTimeout(() => {
                addHospitalMarkers();
            }, 100);

        })
        .catch(error => {
            console.error('Error loading map data:', error);
            initializeBasicMap();
        });
}

function initializeBasicMap() {
    const width = 800;
    const height = 600;

    svg = d3.select('svg')
        .attr("width", width)
        .attr("height", height);

    // Create a simple fallback visualization
    const fallbackData = moroccoRegions.map((region, index) => {
        const row = Math.floor(index / 4);
        const col = index % 4;
        return {
            region: region,
            x: 100 + col * 150,
            y: 100 + row * 100,
            width: 120,
            height: 80
        };
    });

    text = svg.append("text")
        .attr('y', 50)
        .attr('x', width / 2)
        .attr("text-anchor", "middle")
        .style('font-size', '16px')
        .style('font-weight', 'bold')
        .style('fill', '#2c3e50');

    // Create region rectangles
    svg.selectAll('rect')
        .data(fallbackData)
        .enter()
        .append('rect')
        .attr('class', 'region')
        .attr('x', d => d.x)
        .attr('y', d => d.y)
        .attr('width', d => d.width)
        .attr('height', d => d.height)
        .attr('rx', 8)
        .on('mouseover', function(event, d) {
            d3.select(this).style('fill', '#2980B9');
            text.text(d.region);

            const regionHospitals = filteredData.filter(h => h.region === d.region);
            if (regionHospitals.length > 0) {
                showRegionTooltip(event, d.region, regionHospitals.length);
            }
        })
        .on('mouseout', function(d) {
            d3.select(this).style('fill', '#3498DB');
            text.text("");
            hideTooltip();
        })
        .on('click', function(event, d) {
            showRegionDetails(d.region);
        });

    // Add region labels
    svg.selectAll('.region-label')
        .data(fallbackData)
        .enter()
        .append('text')
        .attr('class', 'region-label')
        .attr('x', d => d.x + d.width / 2)
        .attr('y', d => d.y + d.height / 2)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .style('font-size', '10px')
        .style('font-weight', 'bold')
        .style('fill', 'white')
        .style('pointer-events', 'none')
        .text(d => d.region.split('-')[0]);

    // Add hospital markers
    addHospitalMarkers();
}

function addHospitalMarkers() {
    // Remove existing markers
    svg.selectAll('.hospital-marker').remove();

    // Create a simple projection for fallback mode
    if (!projection) {
        projection = d3.geoMercator()
            .center([-7, 31.5])
            .scale(2000)
            .translate([400, 300]);
    }

    // Add hospital markers
    svg.selectAll('.hospital-marker')
        .data(filteredData)
        .enter()
        .append('circle')
        .attr('class', 'hospital-marker')
        .attr('cx', d => {
            if (d.longitude && d.latitude) {
                return projection([d.longitude, d.latitude])[0];
            }
            // Fallback position based on region
            const regionIndex = moroccoRegions.indexOf(d.region);
            return 100 + (regionIndex % 4) * 150 + 60 + Math.random() * 20;
        })
        .attr('cy', d => {
            if (d.longitude && d.latitude) {
                return projection([d.longitude, d.latitude])[1];
            }
            // Fallback position based on region
            const regionIndex = moroccoRegions.indexOf(d.region);
            return 100 + Math.floor(regionIndex / 4) * 100 + 40 + Math.random() * 20;
        })
        .attr('r', 4)
        .attr('fill', d => hospitalTypes[d.type]?.color || '#6b7280')
        .attr('stroke', 'white')
        .attr('stroke-width', 1.5)
        .style('cursor', 'pointer')
        .on('mouseover', function(event, d) {
            d3.select(this).attr('r', 6);
            showHospitalTooltip(event, d);
        })
        .on('mouseout', function() {
            d3.select(this).attr('r', 4);
            hideTooltip();
        })
        .on('click', function(event, d) {
            showHospitalDetails(d);
        });
}

function showRegionTooltip(event, regionName, hospitalCount) {
    const tooltip = document.getElementById('tooltip');
    if (!tooltip) return;

    tooltip.innerHTML = `
        <strong>${regionName}</strong><br>
        ${hospitalCount} établissement(s) hospitalier(s)
    `;
    tooltip.style.left = (event.pageX + 10) + 'px';
    tooltip.style.top = (event.pageY - 30) + 'px';
    tooltip.style.display = 'block';
}

function showHospitalTooltip(event, hospital) {
    const tooltip = document.getElementById('tooltip');
    if (!tooltip) return;

    const typeName = hospitalTypes[hospital.type]?.name || hospital.type;

    tooltip.innerHTML = `
        <strong>${hospital.name}</strong><br>
        Type: ${typeName}<br>
        Région: ${hospital.region}<br>
        Délégation: ${hospital.delegation}
    `;
    tooltip.style.left = (event.pageX + 10) + 'px';
    tooltip.style.top = (event.pageY - 30) + 'px';
    tooltip.style.display = 'block';
}

function hideTooltip() {
    const tooltip = document.getElementById('tooltip');
    if (tooltip) {
        tooltip.style.display = 'none';
    }
}

function initializeFilters() {
    // Populate region select
    const regionSelect = document.getElementById('region-select');
    if (regionSelect) {
        // Add empty option
        const emptyOption = document.createElement('option');
        emptyOption.value = '';
        emptyOption.textContent = 'Toutes les régions';
        regionSelect.appendChild(emptyOption);

        // Add region options
        moroccoRegions.forEach(region => {
            const option = document.createElement('option');
            option.value = region;
            option.textContent = region;
            regionSelect.appendChild(option);
        });
    }

    // Populate hospital type checkboxes
    const typeFilters = document.getElementById('type-filters');
    if (typeFilters) {
        Object.entries(hospitalTypes).forEach(([code, info]) => {
            const div = document.createElement('div');
            div.className = 'checkbox-item';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `type-${code}`;
            checkbox.value = code;
            checkbox.checked = true;

            const label = document.createElement('label');
            label.htmlFor = `type-${code}`;
            label.textContent = info.name;

            div.appendChild(checkbox);
            div.appendChild(label);
            typeFilters.appendChild(div);

            currentFilters.types.push(code);
        });
    }
}

function initializeStatistics() {
    updateStatistics();
}

function updateStatistics() {
    const totalElement = document.getElementById('total-hospitals');
    const filteredElement = document.getElementById('filtered-count');
    const topRegionElement = document.getElementById('top-region');
    const topTypeElement = document.getElementById('top-type');

    if (totalElement) totalElement.textContent = hospitalsData.length;
    if (filteredElement) filteredElement.textContent = filteredData.length;

    // Calculate top region
    const regionCounts = {};
    hospitalsData.forEach(hospital => {
        regionCounts[hospital.region] = (regionCounts[hospital.region] || 0) + 1;
    });
    const topRegion = Object.entries(regionCounts).reduce((a, b) => a[1] > b[1] ? a : b, ['', 0]);
    if (topRegionElement) topRegionElement.textContent = `${topRegion[0]} (${topRegion[1]})`;

    // Calculate top type
    const typeCounts = {};
    hospitalsData.forEach(hospital => {
        typeCounts[hospital.type] = (typeCounts[hospital.type] || 0) + 1;
    });
    const topType = Object.entries(typeCounts).reduce((a, b) => a[1] > b[1] ? a : b, ['', 0]);
    const topTypeName = hospitalTypes[topType[0]]?.name || topType[0];
    if (topTypeElement) topTypeElement.textContent = `${topTypeName} (${topType[1]})`;
}

function setupEventListeners() {
    // Search input
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearchInput);
    }

    // Region select
    const regionSelect = document.getElementById('region-select');
    if (regionSelect) {
        regionSelect.addEventListener('change', handleRegionFilter);
    }

    // Type checkboxes
    const typeFilters = document.getElementById('type-filters');
    if (typeFilters) {
        typeFilters.addEventListener('change', handleTypeFilter);
    }

    // Reset filters button
    const resetButton = document.getElementById('reset-filters');
    if (resetButton) {
        resetButton.addEventListener('click', handleResetFilters);
    }
}

function handleSearchInput(event) {
    currentFilters.search = event.target.value.toLowerCase();
    applyFilters();
}

function handleRegionFilter(event) {
    currentFilters.region = event.target.value;
    applyFilters();
}

function handleTypeFilter(event) {
    if (event.target.type === 'checkbox') {
        if (event.target.checked) {
            currentFilters.types.push(event.target.value);
        } else {
            currentFilters.types = currentFilters.types.filter(type => type !== event.target.value);
        }
        applyFilters();
    }
}

function handleResetFilters() {
    // Reset filter state
    currentFilters = {
        region: '',
        types: Object.keys(hospitalTypes),
        search: ''
    };

    // Reset UI elements
    const searchInput = document.getElementById('search-input');
    const regionSelect = document.getElementById('region-select');
    const checkboxes = document.querySelectorAll('#type-filters input[type="checkbox"]');

    if (searchInput) searchInput.value = '';
    if (regionSelect) regionSelect.value = '';
    if (checkboxes) {
        checkboxes.forEach(checkbox => {
            checkbox.checked = true;
        });
    }

    applyFilters();
}

function applyFilters() {
    filteredData = hospitalsData.filter(hospital => {
        // Region filter
        if (currentFilters.region && hospital.region !== currentFilters.region) {
            return false;
        }

        // Type filter
        if (currentFilters.types.length > 0 && !currentFilters.types.includes(hospital.type)) {
            return false;
        }

        // Search filter
        if (currentFilters.search &&
            !hospital.name.toLowerCase().includes(currentFilters.search) &&
            !hospital.region.toLowerCase().includes(currentFilters.search) &&
            !hospital.delegation.toLowerCase().includes(currentFilters.search)) {
            return false;
        }

        return true;
    });

    updateVisualization();
}

function updateVisualization() {
    updateStatistics();
    updateMap();
}

function updateMap() {
    // Update hospital markers
    addHospitalMarkers();

    // Update region colors based on hospital counts
    const regionCounts = {};
    filteredData.forEach(hospital => {
        regionCounts[hospital.region] = (regionCounts[hospital.region] || 0) + 1;
    });

    // Update region colors
    svg.selectAll('.region')
        .style('fill', function() {
            const regionName = this.getAttribute('data-region') ||
                             this.__data__?.properties?.name;
            const count = regionCounts[regionName] || 0;

            // Simple color scale based on count
            if (count === 0) return '#e0e0e0';
            if (count <= 2) return '#93c5fd';
            if (count <= 5) return '#60a5fa';
            return '#3b82f6';
        });
}

function showRegionDetails(regionName) {
    const regionHospitals = filteredData.filter(h => h.region === regionName);

    let content = `
        <h3>${regionName}</h3>
        <p><strong>Nombre d'établissements:</strong> ${regionHospitals.length}</p>
    `;

    if (regionHospitals.length > 0) {
        content += `
            <div class="hospital-list">
                <h4>Établissements:</h4>
                <ul>
                    ${regionHospitals.map(hospital => `
                        <li>
                            <strong>${hospital.name}</strong>
                            (${hospitalTypes[hospital.type]?.name || hospital.type})
                            - ${hospital.delegation}
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
    }

    // Show in alert for simplicity - in real app, use a modal
    alert(content);
}

function showHospitalDetails(hospital) {
    const typeName = hospitalTypes[hospital.type]?.name || hospital.type;

    const content = `
        <h3>${hospital.name}</h3>
        <p><strong>Type:</strong> ${typeName}</p>
        <p><strong>Région:</strong> ${hospital.region}</p>
        <p><strong>Délégation:</strong> ${hospital.delegation}</p>
        ${hospital.latitude && hospital.longitude ?
            `<p><strong>Coordonnées:</strong> ${hospital.latitude.toFixed(4)}, ${hospital.longitude.toFixed(4)}</p>` :
            ''
        }
    `;

    // Show in alert for simplicity - in real app, use a modal
    alert(content);
}

// Export function for potential use in HTML
window.filterByRegion = function(region) {
    currentFilters.region = region;
    const regionSelect = document.getElementById('region-select');
    if (regionSelect) {
        regionSelect.value = region;
    }
    applyFilters();
};

window.resetFilters = handleResetFilters;

console.log('index.js loaded successfully');
