/**
 * Student Attendance Calculator
 * Calculates safe bunks per subject based on 75% attendance requirement
 * Assumes 75 working days and 15 weeks per semester
 */

class AttendanceCalculator {
    constructor() {
        this.subjects = [];
        this.init();
    }

    /**
     * Initialize the calculator
     */
    init() {
        this.bindEvents();
        this.updateDisplay();
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        const form = document.getElementById('subjectForm');
        const clearAllBtn = document.getElementById('clearAll');

        form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        clearAllBtn.addEventListener('click', () => this.clearAllSubjects());

        // Add real-time validation
        const inputs = form.querySelectorAll('input[type="number"]');
        inputs.forEach(input => {
            input.addEventListener('input', (e) => this.validateInput(e));
            input.addEventListener('blur', (e) => this.validateInput(e));
        });

        // Add input validation for attended vs conducted classes
        const attendedInput = document.getElementById('classesAttended');
        const conductedInput = document.getElementById('classesConducted');
        
        attendedInput.addEventListener('input', () => this.validateAttendanceRatio());
        conductedInput.addEventListener('input', () => this.validateAttendanceRatio());
    }

    /**
     * Handle form submission
     */
    handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const subjectData = {
            name: formData.get('subjectName').trim(),
            attended: parseInt(formData.get('classesAttended')),
            conducted: parseInt(formData.get('classesConducted')),
            perWeek: parseInt(formData.get('classesPerWeek'))
        };

        // Validate the data
        const validation = this.validateSubjectData(subjectData);
        if (!validation.isValid) {
            this.showError(validation.message);
            return;
        }

        // Check for duplicate subject names
        if (this.subjects.some(subject => subject.name.toLowerCase() === subjectData.name.toLowerCase())) {
            this.showError('A subject with this name already exists. Please use a different name.');
            return;
        }

        // Calculate attendance metrics
        const calculatedData = this.calculateAttendanceMetrics(subjectData);
        
        // Add to subjects array
        this.subjects.push(calculatedData);
        
        // Update display
        this.updateDisplay();
        
        // Reset form
        e.target.reset();
        
        // Focus on subject name for quick entry
        document.getElementById('subjectName').focus();
    }

    /**
     * Validate subject data
     */
    validateSubjectData(data) {
        if (!data.name) {
            return { isValid: false, message: 'Please enter a subject name.' };
        }

        if (data.name.length < 2) {
            return { isValid: false, message: 'Subject name must be at least 2 characters long.' };
        }

        if (isNaN(data.attended) || data.attended < 0) {
            return { isValid: false, message: 'Classes attended must be a valid number (0 or greater).' };
        }

        if (isNaN(data.conducted) || data.conducted < 1) {
            return { isValid: false, message: 'Classes conducted must be a valid number (1 or greater).' };
        }

        if (isNaN(data.perWeek) || data.perWeek < 1 || data.perWeek > 10) {
            return { isValid: false, message: 'Classes per week must be between 1 and 10.' };
        }

        if (data.attended > data.conducted) {
            return { isValid: false, message: 'Classes attended cannot be more than classes conducted.' };
        }

        return { isValid: true };
    }

    /**
     * Calculate attendance metrics for a subject
     */
    calculateAttendanceMetrics(data) {
        // Constants based on requirements
        const SEMESTER_WEEKS = 15;
        const REQUIRED_ATTENDANCE_PERCENTAGE = 0.75;

        // Calculate total classes in semester
        const totalClasses = data.perWeek * SEMESTER_WEEKS;
        
        // Calculate required classes for 75% attendance
        const requiredClasses = Math.ceil(REQUIRED_ATTENDANCE_PERCENTAGE * totalClasses);
        
        // Calculate classes missed so far
        const classesMissed = data.conducted - data.attended;
        
        // Calculate current attendance percentage
        const currentAttendancePercent = (data.attended / data.conducted) * 100;
        
        // Calculate safe bunks or classes needed
        let safeBunks = 0;
        let classesToAttend = 0;
        
        if (currentAttendancePercent >= 75) {
            // Calculate safe bunks
            safeBunks = totalClasses - requiredClasses - classesMissed;
            safeBunks = Math.max(0, safeBunks); // Ensure non-negative
        } else {
            // Calculate classes needed to attend
            classesToAttend = requiredClasses - data.attended;
            classesToAttend = Math.max(0, classesToAttend); // Ensure non-negative
        }

        return {
            ...data,
            totalClasses,
            requiredClasses,
            classesMissed,
            currentAttendancePercent: Math.round(currentAttendancePercent * 100) / 100, // Round to 2 decimal places
            safeBunks,
            classesToAttend,
            status: this.getAttendanceStatus(currentAttendancePercent),
            id: Date.now() + Math.random() // Simple ID for removal
        };
    }

    /**
     * Get attendance status based on percentage
     */
    getAttendanceStatus(percentage) {
        if (percentage >= 80) return 'safe';
        if (percentage >= 75) return 'warning';
        return 'danger';
    }

    /**
     * Update the display
     */
    updateDisplay() {
        const emptyState = document.getElementById('emptyState');
        const resultsTable = document.getElementById('resultsTable');
        const tableBody = document.getElementById('resultsTableBody');

        if (this.subjects.length === 0) {
            emptyState.style.display = 'block';
            resultsTable.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            resultsTable.style.display = 'block';
            
            // Generate table rows
            tableBody.innerHTML = this.subjects.map(subject => this.generateTableRow(subject)).join('');
        }
    }

    /**
     * Generate table row for a subject
     */
    generateTableRow(subject) {
        const attendanceClass = `attendance-${subject.status}`;
        const statusClass = `status-${subject.status}`;
        
        let actionColumn = '';
        if (subject.currentAttendancePercent >= 75) {
            actionColumn = `<span class="${statusClass}">Safe Bunks: ${subject.safeBunks}</span>`;
        } else {
            actionColumn = `<span class="${statusClass}">Attend ${subject.classesToAttend} more classes</span>`;
        }

        return `
            <tr>
                <td>
                    <strong>${this.escapeHtml(subject.name)}</strong>
                    <br>
                    <small style="color: var(--text-muted);">
                        ${subject.attended}/${subject.conducted} classes
                    </small>
                </td>
                <td>
                    <span class="attendance-percentage ${attendanceClass}">
                        ${subject.currentAttendancePercent}%
                    </span>
                </td>
                <td>
                    <span class="${statusClass}">
                        ${subject.status === 'safe' ? 'Safe' : subject.status === 'warning' ? 'At Risk' : 'Critical'}
                    </span>
                </td>
                <td>${actionColumn}</td>
                <td>
                    <button class="btn btn-danger" onclick="calculator.removeSubject('${subject.id}')" aria-label="Remove ${this.escapeHtml(subject.name)}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }

    /**
     * Remove a subject
     */
    removeSubject(id) {
        const numericId = parseFloat(id);
        this.subjects = this.subjects.filter(subject => subject.id !== numericId);
        this.updateDisplay();
    }

    /**
     * Clear all subjects
     */
    clearAllSubjects() {
        if (this.subjects.length === 0) return;
        
        if (confirm('Are you sure you want to clear all subjects? This action cannot be undone.')) {
            this.subjects = [];
            this.updateDisplay();
        }
    }

    /**
     * Validate individual inputs
     */
    validateInput(e) {
        const input = e.target;
        const value = parseFloat(input.value);
        
        // Remove custom validation styles
        input.classList.remove('input-error');
        
        if (input.hasAttribute('min') && value < parseFloat(input.getAttribute('min'))) {
            input.classList.add('input-error');
        }
        
        if (input.hasAttribute('max') && value > parseFloat(input.getAttribute('max'))) {
            input.classList.add('input-error');
        }
    }

    /**
     * Validate attendance ratio (attended vs conducted)
     */
    validateAttendanceRatio() {
        const attendedInput = document.getElementById('classesAttended');
        const conductedInput = document.getElementById('classesConducted');
        
        const attended = parseFloat(attendedInput.value) || 0;
        const conducted = parseFloat(conductedInput.value) || 0;
        
        // Remove existing validation styles
        attendedInput.classList.remove('input-error');
        
        if (conducted > 0 && attended > conducted) {
            attendedInput.classList.add('input-error');
        }
    }

    /**
     * Show error message
     */
    showError(message) {
        const errorToast = document.getElementById('errorToast');
        const errorMessage = document.getElementById('errorMessage');
        
        errorMessage.textContent = message;
        errorToast.style.display = 'flex';
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.hideErrorToast();
        }, 5000);
    }

    /**
     * Hide error toast
     */
    hideErrorToast() {
        const errorToast = document.getElementById('errorToast');
        errorToast.style.display = 'none';
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        
        return text.replace(/[&<>"']/g, (m) => map[m]);
    }
}

// Global function for toast closing (accessible from HTML)
function hideErrorToast() {
    calculator.hideErrorToast();
}

// Add CSS for input error styling
const style = document.createElement('style');
style.textContent = `
    .input-error {
        border-color: var(--danger) !important;
        box-shadow: 0 0 0 3px rgba(231, 76, 60, 0.1) !important;
    }
`;
document.head.appendChild(style);

// Initialize calculator when DOM is loaded
let calculator;
document.addEventListener('DOMContentLoaded', () => {
    calculator = new AttendanceCalculator();
});

// Handle browser back/forward navigation (if needed)
window.addEventListener('pageshow', (e) => {
    if (e.persisted && calculator) {
        calculator.updateDisplay();
    }
});
