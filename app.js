$(document).ready(function () {
    // --- DATA MANAGEMENT ---

    /**
     * Loads all saved data from LocalStorage and populates the form.
     */
    function loadData() {
        const residentStartDate = localStorage.getItem('residentStartDate');
        if (residentStartDate) {
            $('#resident-start-date').val(residentStartDate);
        }

        const absencePeriods = JSON.parse(localStorage.getItem('absencePeriods')) || [];
        const absenceTableBody = $('#absence-table tbody');
        absenceTableBody.empty(); // Clear existing rows before loading
        absencePeriods.forEach(period => {
            addAbsenceRow(period.start, period.end);
        });

        const lastResult = localStorage.getItem('lastResult');
        if (lastResult) {
            $('#result-output').html(lastResult);
            $('#result-card').show();
        }
    }

    /**
     * Saves all form data and results to LocalStorage.
     */
    function saveData() {
        // Save resident start date
        localStorage.setItem('residentStartDate', $('#resident-start-date').val());

        // Save absence periods
        const absencePeriods = [];
        $('#absence-table tbody tr').each(function () {
            const start = $(this).find('.absence-start-date').val();
            const end = $(this).find('.absence-end-date').val();
            if (start && end) {
                absencePeriods.push({ start, end });
            }
        });
        localStorage.setItem('absencePeriods', JSON.stringify(absencePeriods));

        // Save last calculation result
        const lastResult = $('#result-output').html();
        if (lastResult.trim().length > 0) {
            localStorage.setItem('lastResult', lastResult);
        }
    }

    /**
     * Clears all data from LocalStorage and resets the form.
     */
    function clearData() {
        if (confirm('Are you sure you want to clear all saved data? This cannot be undone.')) {
            localStorage.clear();
            $('#resident-start-date').val('');
            $('#absence-table tbody').empty();
            $('#result-output').empty();
            $('#result-card').hide();
            addAbsenceRow(); // Add one empty row to start
        }
    }

    // --- UI LOGIC ---

    /**
     * Adds a new row to the absence periods table.
     * @param {string} [start=''] - Optional start date to pre-fill.
     * @param {string} [end=''] - Optional end date to pre-fill.
     */
    function addAbsenceRow(start = '', end = '') {
        const row = `
            <tr>
                <td><input type="date" class="form-control absence-start-date" value="${start}"></td>
                <td><input type="date" class="form-control absence-end-date" value="${end}"></td>
                <td><button class="btn btn-danger btn-sm delete-absence-row">Delete</button></td>
            </tr>
        `;
        $('#absence-table tbody').append(row);
    }

    // --- CALCULATION LOGIC ---

    /**
     * Main function to calculate the eligibility date.
     */
    function calculateEligibility() {
        const residentStartDateStr = $('#resident-start-date').val();
        if (!residentStartDateStr) {
            alert('Please enter the date you became a resident.');
            return;
        }

        const residentStartDate = new Date(residentStartDateStr);
        const absencePeriods = getAbsencePeriods();

        // Validate absence periods
        for (const period of absencePeriods) {
            if (period.start > period.end) {
                alert('Error: An absence period has a start date that is after its end date.');
                return;
            }
        }

        let currentDate = new Date(residentStartDate);
        currentDate.setFullYear(currentDate.getFullYear() + 4); // Start checking from a reasonable date

        // Loop day by day to find the first eligible date
        for (let i = 0; i < 365 * 10; i++) { // Check for up to 10 years
            currentDate.setDate(currentDate.getDate() + 1);
            const fiveYearWindowEnd = new Date(currentDate);
            const fiveYearWindowStart = new Date(currentDate);
            fiveYearWindowStart.setFullYear(fiveYearWindowStart.getFullYear() - 5);
            
            if (fiveYearWindowStart < residentStartDate) {
                continue; // The 5-year window cannot start before residency
            }

            const { totalDaysPresent, yearlyChecks } = checkPresence(fiveYearWindowStart, fiveYearWindowEnd, absencePeriods);
            
            const totalRequirementMet = totalDaysPresent >= 1350;
            const allYearlyRequirementsMet = yearlyChecks.every(year => year.daysPresent >= 240);

            if (totalRequirementMet && allYearlyRequirementsMet) {
                displayResult(fiveYearWindowEnd, totalDaysPresent, yearlyChecks);
                return; // Found the first eligible date
            }
        }

        // If no date is found after a long search
        displayNoResult();
    }

    /**
     * Retrieves and parses absence periods from the table.
     * @returns {Array<{start: Date, end: Date}>}
     */
    function getAbsencePeriods() {
        const periods = [];
        $('#absence-table tbody tr').each(function () {
            const startStr = $(this).find('.absence-start-date').val();
            const endStr = $(this).find('.absence-end-date').val();
            if (startStr && endStr) {
                periods.push({
                    start: new Date(startStr),
                    end: new Date(endStr)
                });
            }
        });
        return periods;
    }

    /**
     * Checks if a given date falls within any of the absence periods.
     * @param {Date} date - The date to check.
     * @param {Array<{start: Date, end: Date}>} absencePeriods - The array of absence periods.
     * @returns {boolean} - True if the date is an absence day, false otherwise.
     */
    function isAbsent(date, absencePeriods) {
        const time = date.getTime();
        for (const period of absencePeriods) {
            if (time >= period.start.getTime() && time <= period.end.getTime()) {
                return true;
            }
        }
        return false;
    }

    /**
     * Checks presence requirements for a given 5-year window.
     * @param {Date} windowStart - The start of the 5-year window.
     * @param {Date} windowEnd - The end of the 5-year window.
     * @param {Array<{start: Date, end: Date}>} absencePeriods - The array of absence periods.
     * @returns {{totalDaysPresent: number, yearlyChecks: Array<Object>}}
     */
    function checkPresence(windowStart, windowEnd, absencePeriods) {
        let totalDaysPresent = 0;
        const yearlyChecks = [];

        for (let i = 0; i < 5; i++) {
            const yearStart = new Date(windowStart);
            yearStart.setFullYear(yearStart.getFullYear() + i);
            const yearEnd = new Date(yearStart);
            yearEnd.setFullYear(yearEnd.getFullYear() + 1);
            yearEnd.setDate(yearEnd.getDate() - 1); // Inclusive end date of the 12-month period

            let daysPresentInYear = 0;
            let currentDay = new Date(yearStart);
            while (currentDay <= yearEnd) {
                if (!isAbsent(currentDay, absencePeriods)) {
                    daysPresentInYear++;
                }
                currentDay.setDate(currentDay.getDate() + 1);
            }
            
            totalDaysPresent += daysPresentInYear;
            yearlyChecks.push({
                period: `${formatDate(yearStart)} - ${formatDate(yearEnd)}`,
                daysPresent: daysPresentInYear,
                requirementMet: daysPresentInYear >= 240
            });
        }
        return { totalDaysPresent, yearlyChecks };
    }


    // --- DISPLAY LOGIC ---

    /**
     * Formats a Date object into dd/mm/yyyy string format.
     * @param {Date} date - The date to format.
     * @returns {string}
     */
    function formatDate(date) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    /**
     * Displays the final calculation result on the page.
     * @param {Date} eligibilityDate - The calculated eligibility date.
     * @param {number} totalDaysPresent - Total days present in the 5-year window.
     * @param {Array<Object>} yearlyChecks - The breakdown of presence for each 12-month period.
     */
    function displayResult(eligibilityDate, totalDaysPresent, yearlyChecks) {
        const totalRequirementMet = totalDaysPresent >= 1350;
        const resultOutput = $('#result-output');
        resultOutput.empty();

        const eligibilityHtml = `
            <div class="alert alert-success">
                <h4>Earliest Eligibility Date: ${formatDate(eligibilityDate)}</h4>
            </div>
            <h5>Summary for the 5-year period ending on ${formatDate(eligibilityDate)}:</h5>
            <p class="text-muted small">Note: The presence requirements are assessed on a rolling 5-year basis. The periods below represent the first 5-year window in which all requirements were met.</p>
            <p><strong>Total Days Present in NZ:</strong> ${totalDaysPresent} / 1350 <span class="${totalRequirementMet ? 'met' : 'not-met'}">(${totalRequirementMet ? 'Met' : 'Not Met'})</span></p>
            
            <table class="table table-bordered summary-table">
                <thead>
                    <tr>
                        <th>12-Month Period</th>
                        <th>Days Present</th>
                        <th>Requirement (240+ days)</th>
                    </tr>
                </thead>
                <tbody>
                    ${yearlyChecks.map(year => `
                        <tr>
                            <td>${year.period}</td>
                            <td>${year.daysPresent}</td>
                            <td class="${year.requirementMet ? 'met' : 'not-met'}">${year.requirementMet ? 'Met' : 'Not Met'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        resultOutput.html(eligibilityHtml);
        $('#result-card').show();
        saveData(); // Save the successful result
    }

    /**
     * Displays a message if no eligible date is found.
     */
    function displayNoResult() {
        const resultOutput = $('#result-output');
        resultOutput.html(`
            <div class="alert alert-danger">
                <h4>Eligibility Date Not Found</h4>
                <p>Based on the dates provided, an eligibility date could not be determined within the next 10 years. Please check your dates or add more time to your residency period.</p>
            </div>
        `);
        $('#result-card').show();
    }


    // --- EVENT LISTENERS ---

    $('#add-absence-row').on('click', function () {
        addAbsenceRow();
    });

    $('#absence-table').on('click', '.delete-absence-row', function () {
        $(this).closest('tr').remove();
        saveData();
    });


    $('#calculate-btn').on('click', calculateEligibility);

    $('#reset-btn').on('click', clearData);

    // Save data automatically on any input change
    $('#resident-start-date').on('change', saveData);
    $('#absence-table').on('change', 'input', saveData);


    // --- INITIALIZATION ---

    loadData(); // Load data when the page loads
    
    // If no absence rows exist after loading, add one empty one
    if ($('#absence-table tbody tr').length === 0) {
        addAbsenceRow();
    }
});