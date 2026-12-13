(function () {
const wrapper = document.getElementById('schedule-wrapper');
if (!wrapper) return;
const HW_LONG_THRESHOLD = 45;

function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function renderItem(item) {
    if (item.type === 'window') {
        return `<div class="day-header is-window">${escapeHtml(item.text)}</div>`;
    }
    const hasNote = Boolean(item.note);
    const hwText = item.hw || '—';
    const isLongHw = hwText.length > HW_LONG_THRESHOLD;
    const isCurrent = Boolean(item.isCurrent);

    const noteBadge = hasNote
        ? `<span class="note-badge" aria-hidden="true">!</span>`
        : '';
    const noteBlock = hasNote
        ? `<div class="lesson-note">${escapeHtml(item.note)}</div>`
        : '';
    const timeBlock = item.startTime
        ? `<div class="lesson-time">
               <span class="time-start">${escapeHtml(item.startTime)}</span>
               <span class="time-end">${escapeHtml(item.endTime || '')}</span>
           </div>`
        : '';
    
    const addHwBtn = isCurrent 
        ? `<button class="add-hw-btn" type="button" aria-label="Добавить ДЗ на следующее занятие">+</button>`
        : '';

    return `
    <div class="lesson-row ${hasNote ? 'has-note' : ''} ${isLongHw ? 'has-long-hw' : ''} ${isCurrent ? 'is-current' : ''}">
        ${timeBlock}
        <div class="lesson-num" data-label="Пара">${escapeHtml(item.num)}</div>
        <div class="lesson-subject">${escapeHtml(item.subject)} ${noteBadge}</div>
        <div class="lesson-room" data-label="Аудитория">${escapeHtml(item.room)}</div>
        <div class="lesson-hw" data-label="ДЗ">
            <span class="hw-text">${escapeHtml(hwText)}</span>
            ${isLongHw ? '<span class="hw-toggle" aria-hidden="true">▾</span>' : ''}
            ${addHwBtn}
        </div>
        ${noteBlock}
    </div>
    `;
}

function renderSchedule(data) {
    const table = document.createElement('div');
    table.className = 'schedule-table';

    table.insertAdjacentHTML('beforeend', `
        <div class="schedule-header">
            <div>Время</div>
            <div>№</div>
            <div>Предмет</div>
            <div>Ауд.</div>
            <div>Домашнее задание</div>
        </div>
    `);

    data.forEach((day, dayIndex) => {
        const isToday = Boolean(day.isToday);
        const hasNote = Boolean(day.dayNote);
        const todayClass = isToday ? 'is-today' : '';
        const noteClass = hasNote ? 'has-note' : '';

        table.insertAdjacentHTML('beforeend',
            `<div class="day-header ${todayClass} ${noteClass}">${escapeHtml(day.dayHeader)}${hasNote ? '<span class="note-badge" aria-hidden="true">!</span>' : ''}</div>`
        );

        if (hasNote) {
            table.insertAdjacentHTML('beforeend',
                `<div class="day-note">${escapeHtml(day.dayNote)}</div>`
            );
        }

        day.items.forEach(item => {
            table.insertAdjacentHTML('beforeend', renderItem(item));
        });
    });

    wrapper.appendChild(table);
}

const themeToggle = document.querySelector('.theme-toggle');
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('theme-dark');
    });
}

const viewBtns = document.querySelectorAll('.view-switcher__btn');
viewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        viewBtns.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
    });
});

const noteDropdown = document.querySelector('.dropdown');
if (noteDropdown) {
    const noteBtn = noteDropdown.querySelector('.btn--add-note');
    noteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        noteDropdown.classList.toggle('is-open');
    });
    document.addEventListener('click', () => {
        noteDropdown.classList.remove('is-open');
    });
}

const addHwTopBtn = document.querySelector('.btn--add-hw');
if (addHwTopBtn) {
    addHwTopBtn.addEventListener('click', () => { /* plug */ });
}

const profileBtn = document.querySelector('.profile-toggle');
if (profileBtn) {
    profileBtn.addEventListener('click', () => { /* plug */ });
}

const scheduleData = window.scheduleData || window.scheduleDays || [];
if (scheduleData.length > 0) {
    renderSchedule(scheduleData);
}

wrapper.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.add-hw-btn');
    if (addBtn) {
        e.stopPropagation();
        const result = window.prompt('Домашнее задание на следующее занятие:', '');
        if (result !== null && result.trim() !== '') {
            window.alert('Сохранено: ' + result);
        }
        return;
    }

    const dayHeader = e.target.closest('.day-header.has-note');
    if (dayHeader) {
        dayHeader.classList.toggle('is-open');
        return;
    }

    const subjectCell = e.target.closest('.lesson-row.has-note .lesson-subject');
    if (subjectCell) {
        subjectCell.closest('.lesson-row').classList.toggle('is-open');
        return;
    }

    const hwCell = e.target.closest('.lesson-row.has-long-hw .lesson-hw');
    if (hwCell) {
        hwCell.closest('.lesson-row').classList.toggle('is-hw-open');
    }
});
})();
