// Глобальные переменные
let currentRole = null;
let currentTable = null;
let currentGuestsCount = 1;
let currentGuestNumber = 1;
let paymentType = 'single';
let orders = {};
let menuItems = [];
let tables = [];
let bookings = [];
let staff = [];
let activityLog = []; // Журнал активности
let chefs = []; // Повара
let kitchenOrders = []; // Заказы на кухне
let waiterNotifications = []; // Уведомления для официантов

// Сохранение состояния сессии
function saveSessionState() {
    const sessionState = {
        currentRole: currentRole,
        currentTable: currentTable,
        currentGuestsCount: currentGuestsCount,
        currentGuestNumber: currentGuestNumber,
        paymentType: paymentType,
        orders: orders,
        tables: tables,
        bookings: bookings,
        staff: staff,
        activityLog: activityLog
    };
    sessionStorage.setItem('restaurantSession', JSON.stringify(sessionState));
}

// Восстановление состояния сессии
function restoreSessionState() {
    const savedSession = sessionStorage.getItem('restaurantSession');
    if (savedSession) {
        try {
            const sessionState = JSON.parse(savedSession);
            currentRole = sessionState.currentRole;
            currentTable = sessionState.currentTable;
            currentGuestsCount = sessionState.currentGuestsCount;
            currentGuestNumber = sessionState.currentGuestNumber;
            paymentType = sessionState.paymentType;
            orders = sessionState.orders || {};
            tables = sessionState.tables || [];
            bookings = sessionState.bookings || [];
            staff = sessionState.staff || [];
            activityLog = sessionState.activityLog || [];
            
            // Если есть сохраненная роль, восстановить интерфейс
            if (currentRole) {
                showRoleInterface(currentRole);
            }
        } catch (error) {
            console.error('Error restoring session state:', error);
            initializeData();
        }
    } else {
        initializeData();
    }
}

// Показать интерфейс соответствующей роли
function showRoleInterface(role) {
    // Скрыть экран выбора роли
    document.getElementById('roleSelection').classList.add('hidden');
    
    // Показать соответствующую панель
    switch(role) {
        case 'admin':
            document.getElementById('adminPanel').classList.remove('hidden');
            initializeAdminPanel();
            break;
        case 'hostess':
            document.getElementById('hostessPanel').classList.remove('hidden');
            initializeHostessPanel();
            break;
        case 'waiter':
            document.getElementById('waiterPanel').classList.remove('hidden');
            initializeWaiterPanel();
            break;
        case 'kitchen':
            document.getElementById('kitchenPanel').classList.remove('hidden');
            initializeKitchenPanel();
            break;
    }
}

// Обновить текущую страницу без потери сессии
function refreshCurrentPage() {
    // Добавить анимацию вращения иконки
    event.target.closest('.refresh-btn').querySelector('i').style.animation = 'spin 1s linear';
    
    // Сохранить текущее состояние
    saveSessionState();
    
    // Обновить данные без перезагрузки страницы
    setTimeout(() => {
        // Обновить статистику и таблицы
        if (currentRole === 'admin') {
            updateAdminStats();
            renderAdminTables();
            renderActivityLog();
        } else if (currentRole === 'hostess') {
            renderHostessTables();
        } else if (currentRole === 'waiter') {
            renderWaiterTables();
        } else if (currentRole === 'kitchen') {
            renderChefs();
            renderKitchenOrders();
            updateKitchenStats();
        }
        
        // Остановить анимацию
        event.target.closest('.refresh-btn').querySelector('i').style.animation = '';
        
        // Показать уведомление об обновлении
        showNotification('Данные обновлены');
    }, 1000);
}

// Показать уведомление
function showNotification(message) {
    // Создать элемент уведомления
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #C7A86D;
        color: #1E1E1E;
        padding: 12px 20px;
        border-radius: 8px;
        font-weight: 500;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    // Добавить анимацию
    const style = document.createElement('style');
    style.textContent = `
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Удалить уведомление через 3 секунды
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Инициализация данных
function initializeData() {
    // Инициализация столов (20 столов с отслеживанием времени)
    const now = new Date();
    tables = [
        { id: 1, number: 1, capacity: 2, status: 'free', last_status_change: new Date(now - 2 * 60 * 60 * 1000) }, // 2 часа назад
        { id: 2, number: 2, capacity: 2, status: 'free', last_status_change: new Date(now - 30 * 60 * 1000) }, // 30 минут назад
        { id: 3, number: 3, capacity: 2, status: 'free', last_status_change: new Date(now - 45 * 60 * 1000) }, // 45 минут назад
        { id: 4, number: 4, capacity: 2, status: 'occupied', last_status_change: new Date(now - 25 * 60 * 1000) }, // 25 минут назад
        { id: 5, number: 5, capacity: 4, status: 'free', last_status_change: new Date(now - 3 * 60 * 60 * 1000) }, // 3 часа назад
        { id: 6, number: 6, capacity: 4, status: 'reserved', last_status_change: new Date(now - 15 * 60 * 1000) }, // 15 минут назад
        { id: 7, number: 7, capacity: 4, status: 'occupied', last_status_change: new Date(now - 5 * 60 * 1000) }, // 5 минут назад
        { id: 8, number: 8, capacity: 4, status: 'occupied', last_status_change: new Date(now - 40 * 60 * 1000) }, // 40 минут назад
        { id: 9, number: 9, capacity: 6, status: 'free', last_status_change: new Date(now - 1.5 * 60 * 60 * 1000) }, // 1.5 часа назад
        { id: 10, number: 10, capacity: 6, status: 'reserved', last_status_change: new Date(now - 20 * 60 * 1000) }, // 20 минут назад
        { id: 11, number: 11, capacity: 6, status: 'free', last_status_change: new Date(now - 4 * 60 * 60 * 1000) }, // 4 часа назад
        { id: 12, number: 12, capacity: 6, status: 'free', last_status_change: new Date(now - 10 * 60 * 1000) }, // 10 минут назад
        { id: 13, number: 13, capacity: 2, status: 'occupied', last_status_change: new Date(now - 55 * 60 * 1000) }, // 55 минут назад
        { id: 14, number: 14, capacity: 2, status: 'free', last_status_change: new Date(now - 5 * 60 * 60 * 1000) }, // 5 часов назад
        { id: 15, number: 15, capacity: 4, status: 'reserved', last_status_change: new Date(now - 35 * 60 * 1000) }, // 35 минут назад
        { id: 16, number: 16, capacity: 4, status: 'free', last_status_change: new Date(now - 1 * 60 * 60 * 1000) }, // 1 час назад
        { id: 17, number: 17, capacity: 4, status: 'occupied', last_status_change: new Date(now - 50 * 60 * 1000) }, // 50 минут назад
        { id: 18, number: 18, capacity: 6, status: 'free', last_status_change: new Date(now - 2.5 * 60 * 60 * 1000) }, // 2.5 часа назад
        { id: 19, number: 19, capacity: 6, status: 'reserved', last_status_change: new Date(now - 60 * 60 * 1000) }, // 1 час назад
        { id: 20, number: 20, capacity: 6, status: 'free', last_status_change: new Date(now - 6 * 60 * 60 * 1000) } // 6 часов назад
    ];

    // Инициализация меню
    menuItems = [
        { id: 1, name: 'Салат Цезарь', category: 'salads', price: 350, description: 'Классический салат с курицей и соусом' },
        { id: 2, name: 'Греческий салат', category: 'salads', price: 280, description: 'С овощами, фетой и оливками' },
        { id: 3, name: 'Борщ', category: 'soups', price: 250, description: 'Традиционный украинский борщ со сметаной' },
        { id: 4, name: 'Крем-суп из грибов', category: 'soups', price: 220, description: 'Нежный грибной суп с сливками' },
        { id: 5, name: 'Стейк говяжий', category: 'hot', price: 850, description: 'Стейк из мраморной говядины с гарниром' },
        { id: 6, name: 'Курица-гриль', category: 'hot', price: 450, description: 'Запеченная курица с овощами' },
        { id: 7, name: 'Паста Карбонара', category: 'hot', price: 420, description: 'Итальянская паста с беконом и пармезаном' },
        { id: 8, name: 'Пицца Маргарита', category: 'hot', price: 550, description: 'Классическая итальянская пицца' },
        { id: 9, name: 'Рыба на гриле', category: 'hot', price: 680, description: 'Лосось с лимоном и травами' },
        { id: 10, name: 'Кофе', category: 'drinks', price: 150, description: 'Свежесваренный эспрессо' },
        { id: 11, name: 'Чай', category: 'drinks', price: 100, description: 'Зеленый или черный чай' },
        { id: 12, name: 'Сок апельсиновый', category: 'drinks', price: 120, description: 'Свежевыжатый апельсиновый сок' },
        { id: 13, name: 'Морс', category: 'drinks', price: 110, description: 'Клюквенный морс' },
        { id: 14, name: 'Вода', category: 'drinks', price: 80, description: 'Минеральная вода' }
    ];

    // Инициализация бронирований
    bookings = [
        { id: 1, table_id: 6, customer_name: 'Иван Петров', customer_phone: '+79991234567', guests_count: 4, booking_time: '2024-01-15T19:00', status: 'confirmed', duration: 120 },
        { id: 2, table_id: 10, customer_name: 'Мария Иванова', customer_phone: '+79992345678', guests_count: 6, booking_time: '2024-01-15T20:00', status: 'confirmed', duration: 180 },
        { id: 3, table_id: 3, customer_name: 'Алексей Сидоров', customer_phone: '+79993456789', guests_count: 2, booking_time: '2024-01-15T18:30', status: 'confirmed', duration: 90 },
        { id: 4, table_id: 15, customer_name: 'Елена Кузнецова', customer_phone: '+79994567890', guests_count: 4, booking_time: '2024-01-15T21:00', status: 'pending', duration: 120 },
        { id: 5, table_id: 8, customer_name: 'Дмитрий Попов', customer_phone: '+79995678901', guests_count: 3, booking_time: '2024-01-16T19:00', status: 'confirmed', duration: 150 },
        { id: 6, table_id: 12, customer_name: 'Ольга Новикова', customer_phone: '+79996789012', guests_count: 5, booking_time: '2024-01-16T20:30', status: 'confirmed', duration: 120 },
        { id: 7, table_id: 18, customer_name: 'Сергей Волков', customer_phone: '+79997890123', guests_count: 6, booking_time: '2024-01-16T18:00', status: 'pending', duration: 180 },
        { id: 8, table_id: 2, customer_name: 'Наталья Морозова', customer_phone: '+79998901234', guests_count: 2, booking_time: '2024-01-17T19:30', status: 'confirmed', duration: 90 },
        { id: 9, table_id: 7, customer_name: 'Павел Лебедев', customer_phone: '+79999012345', guests_count: 4, booking_time: '2024-01-17T20:00', status: 'confirmed', duration: 120 },
        { id: 10, table_id: 14, customer_name: 'Анна Козлова', customer_phone: '+79990123456', guests_count: 3, booking_time: '2024-01-17T18:00', status: 'pending', duration: 150 }
    ];

    // Инициализация сотрудников
    staff = [
        { id: 1, username: 'admin', name: 'Администратор', role: 'admin' },
        { id: 2, username: 'hostess1', name: 'Елена Козлова', role: 'hostess' },
        { id: 3, username: 'hostess2', name: 'Ольга Новикова', role: 'hostess' },
        { id: 4, username: 'waiter1', name: 'Александр Смирнов', role: 'waiter' },
        { id: 5, username: 'waiter2', name: 'Дмитрий Попов', role: 'waiter' },
        { id: 6, username: 'waiter3', name: 'Сергей Волков', role: 'waiter' },
        { id: 7, username: 'waiter4', name: 'Павел Лебедев', role: 'waiter' },
        { id: 8, username: 'waiter5', name: 'Михаил Орлов', role: 'waiter' },
        { id: 9, username: 'waiter6', name: 'Иван Зайцев', role: 'waiter' },
        { id: 10, username: 'waiter7', name: 'Андрей Филиппов', role: 'waiter' },
        { id: 11, username: 'waiter8', name: 'Николай Белов', role: 'waiter' },
        { id: 12, username: 'waiter9', name: 'Виктор Григорьев', role: 'waiter' },
        { id: 13, username: 'chef1', name: 'Андрей Воронов', role: 'chef', specialty: 'hot' },
        { id: 14, username: 'chef2', name: 'Михаил Рыбаков', role: 'chef', specialty: 'hot' },
        { id: 15, username: 'chef3', name: 'Сергей Салатов', role: 'chef', specialty: 'salads' },
        { id: 16, username: 'chef4', name: 'Дмитрий Супов', role: 'chef', specialty: 'soups' },
        { id: 17, username: 'chef5', name: 'Павел Напитков', role: 'chef', specialty: 'drinks' }
    ];

    // Инициализация поворов и их специализаций
    chefs = [
        { id: 13, name: 'Андрей Воронов', specialty: 'hot', specialtyName: 'Горячие блюда', status: 'available', currentOrders: [] },
        { id: 14, name: 'Михаил Рыбаков', specialty: 'hot', specialtyName: 'Горячие блюда', status: 'available', currentOrders: [] },
        { id: 15, name: 'Сергей Салатов', specialty: 'salads', specialtyName: 'Салаты', status: 'available', currentOrders: [] },
        { id: 16, name: 'Дмитрий Супов', specialty: 'soups', specialtyName: 'Супы', status: 'available', currentOrders: [] },
        { id: 17, name: 'Павел Напитков', specialty: 'drinks', specialtyName: 'Напитки', status: 'available', currentOrders: [] }
    ];

    // Инициализация заказов на кухне
    kitchenOrders = [];

    // Инициализация журнала активности
    activityLog = [
        { time: new Date(now - 5 * 60 * 1000), tableNumber: 5, action: 'occupied', message: 'Стол 5 был занят' },
        { time: new Date(now - 10 * 60 * 1000), tableNumber: 3, action: 'reserved', message: 'Стол 3 был забронирован' },
        { time: new Date(now - 15 * 60 * 1000), tableNumber: 8, action: 'free', message: 'Стол 8 стал свободным' },
        { time: new Date(now - 20 * 60 * 1000), tableNumber: 12, action: 'occupied', message: 'Стол 12 был занят' },
        { time: new Date(now - 25 * 60 * 1000), tableNumber: 7, action: 'free', message: 'Стол 7 стал свободным' },
        { time: new Date(now - 30 * 60 * 1000), tableNumber: 15, action: 'reserved', message: 'Стол 15 был забронирован' },
        { time: new Date(now - 35 * 60 * 1000), tableNumber: 2, action: 'occupied', message: 'Стол 2 был занят' },
        { time: new Date(now - 40 * 60 * 1000), tableNumber: 10, action: 'free', message: 'Стол 10 стал свободным' },
        { time: new Date(now - 45 * 60 * 1000), tableNumber: 18, action: 'occupied', message: 'Стол 18 был занят' },
        { time: new Date(now - 50 * 60 * 1000), tableNumber: 6, action: 'reserved', message: 'Стол 6 был забронирован' }
    ];
}

// Выбор роли
function selectRole(role) {
    currentRole = role;
    
    // Сохранить состояние сессии
    saveSessionState();
    
    // Показать соответствующую панель
    showRoleInterface(role);
}

// Выход из системы
function logout() {
    currentRole = null;
    currentTable = null;
    currentGuestsCount = 1;
    currentGuestNumber = 1;
    paymentType = 'single';
    orders = {};
    
    // Очистить сессию
    sessionStorage.removeItem('restaurantSession');
    
    // Скрыть все панели
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('hostessPanel').classList.add('hidden');
    document.getElementById('waiterPanel').classList.add('hidden');
    
    // Показать экран выбора роли
    document.getElementById('roleSelection').classList.remove('hidden');
}

// ===== АДМИН ПАНЕЛЬ =====
function initializeAdminPanel() {
    console.log('Initializing admin panel');
    showAdminSection('overview');
    updateAdminStats();
    renderAdminTables();
    renderActivityLog();
}

function showAdminSection(section) {
    console.log('showAdminSection called with:', section);
    
    // Скрыть все секции
    document.querySelectorAll('.admin-section').forEach(s => s.classList.add('hidden'));
    
    // Удалить активный класс с всех навигационных элементов
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    
    // Показать выбранную секцию
    const sectionElement = document.getElementById('admin' + section.charAt(0).toUpperCase() + section.slice(1));
    if (sectionElement) {
        sectionElement.classList.remove('hidden');
    }
    
    // Добавить активный класс к выбранному навигационному элементу (если есть событие)
    if (event && event.target) {
        const navItem = event.target.closest('.nav-item');
        if (navItem) {
            navItem.classList.add('active');
        }
    } else {
        // Если нет события, найти нужный навигационный элемент по data-section или тексту
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            if (item.textContent.toLowerCase().includes(section.toLowerCase()) || 
                (section === 'overview' && item.textContent.includes('Обзор')) ||
                (section === 'tables' && item.textContent.includes('Столы')) ||
                (section === 'bookings' && item.textContent.includes('Бронирования')) ||
                (section === 'staff' && item.textContent.includes('Сотрудники')) ||
                (section === 'settings' && item.textContent.includes('Настройки'))) {
                item.classList.add('active');
            }
        });
    }
    
    // Загрузить данные для секции
    switch(section) {
        case 'overview':
            updateAdminStats();
            renderAdminTables();
            renderActivityLog();
            break;
        case 'tables':
            renderTablesManagement();
            break;
        case 'bookings':
            renderBookingsTable();
            break;
        case 'staff':
            renderStaffTable();
            break;
    }
}

function updateAdminStats() {
    const stats = {
        total: tables.length,
        free: tables.filter(t => t.status === 'free').length,
        occupied: tables.filter(t => t.status === 'occupied').length,
        reserved: tables.filter(t => t.status === 'reserved').length
    };
    
    document.querySelector('.stat-card.free .stat-number').textContent = stats.free;
    document.querySelector('.stat-card.reserved .stat-number').textContent = stats.reserved;
    document.querySelector('.stat-card.occupied .stat-number').textContent = stats.occupied;
    document.querySelector('.stat-card.total .stat-number').textContent = stats.total;
}

function renderAdminTables() {
    const container = document.getElementById('adminTablesGrid');
    console.log('renderAdminTables called, container:', container);
    console.log('Tables data:', tables);
    
    if (!container) {
        console.error('adminTablesGrid container not found');
        return;
    }
    
    container.innerHTML = '';
    
    tables.forEach(table => {
        console.log('Creating card for table:', table);
        const tableCard = createTableCard(table);
        container.appendChild(tableCard);
    });
    
    console.log('Tables rendered, container children count:', container.children.length);
}

function createTableCard(table) {
    const card = document.createElement('div');
    card.className = `table-card ${table.status}`;
    
    const timeElapsed = getTimeElapsed(table.last_status_change);
    const statusText = getStatusText(table.status);
    const reportText = getReportText(table.status, timeElapsed);
    
    console.log(`Creating table card for table ${table.number}: ${reportText}`);
    
    card.innerHTML = `
        <div class="table-number">${table.number}</div>
        <div class="table-capacity">${table.capacity} мест</div>
        <div class="table-status ${table.status}">${statusText}</div>
        <div class="table-report">${reportText}</div>
    `;
    return card;
}

function renderActivityLog() {
    const container = document.getElementById('activityLog');
    console.log('renderActivityLog called, container:', container);
    
    if (!container) {
        console.error('activityLog container not found');
        return;
    }
    
    container.innerHTML = '';
    
    // Сортировать по времени (сначала самые новые)
    const sortedLog = [...activityLog].sort((a, b) => b.time - a.time);
    
    sortedLog.forEach(entry => {
        const logEntry = createLogEntry(entry);
        container.appendChild(logEntry);
    });
    
    console.log('Activity log rendered, entries count:', sortedLog.length);
}

function createLogEntry(entry) {
    const logEntry = document.createElement('div');
    logEntry.className = 'log-entry';
    
    const timeElapsed = getTimeElapsed(entry.time);
    const statusText = getStatusText(entry.action);
    const messageWithTime = `${entry.message} ${timeElapsed}`;
    
    logEntry.innerHTML = `
        <div class="log-time">${timeElapsed}</div>
        <div class="log-message">${messageWithTime}</div>
        <div class="log-status ${entry.action}">${statusText}</div>
    `;
    
    return logEntry;
}

function getTimeElapsed(statusChangeTime) {
    const now = new Date();
    const diff = now - statusChangeTime;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    
    if (minutes < 1) {
        return 'только что';
    } else if (minutes < 60) {
        return `${minutes} ${getMinutesWord(minutes)} назад`;
    } else if (hours < 24) {
        return `${hours} ${getHoursWord(hours)} назад`;
    } else {
        const days = Math.floor(hours / 24);
        return `${days} ${getDaysWord(days)} назад`;
    }
}

function getMinutesWord(minutes) {
    if (minutes === 1) return 'минуту';
    if (minutes >= 2 && minutes <= 4) return 'минуты';
    return 'минут';
}

function getHoursWord(hours) {
    if (hours === 1) return 'час';
    if (hours >= 2 && hours <= 4) return 'часа';
    return 'часов';
}

function getDaysWord(days) {
    if (days === 1) return 'день';
    if (days >= 2 && days <= 4) return 'дня';
    return 'дней';
}

function getReportText(status, timeElapsed) {
    const statusMap = {
        'free': `Свободен ${timeElapsed}`,
        'occupied': `Занят ${timeElapsed}`,
        'reserved': `Забронирован ${timeElapsed}`
    };
    return statusMap[status] || status;
}

function updateTableStatus(tableId, newStatus) {
    const table = tables.find(t => t.id === tableId);
    if (table) {
        const oldStatus = table.status;
        table.status = newStatus;
        table.last_status_change = new Date();
        
        // Добавить запись в журнал активности
        addActivityLogEntry(table.number, newStatus);
        
        // Обновить отображение во всех панелях
        updateAdminStats();
        renderAdminTables();
        renderHostessTables();
        renderWaiterTables();
        renderTablesManagement();
        renderActivityLog();
    }
}

function addActivityLogEntry(tableNumber, action) {
    const messages = {
        'free': `Стол ${tableNumber} стал свободным`,
        'occupied': `Стол ${tableNumber} был занят`,
        'reserved': `Стол ${tableNumber} был забронирован`
    };
    
    const entry = {
        time: new Date(),
        tableNumber: tableNumber,
        action: action,
        message: messages[action] || `Стол ${tableNumber} изменен`
    };
    
    activityLog.unshift(entry); // Добавить в начало массива
    
    // Ограничить размер журнала (хранить последние 50 записей)
    if (activityLog.length > 50) {
        activityLog = activityLog.slice(0, 50);
    }
    
    // Обновить отображение журнала активности
    renderActivityLog();
}

function getStatusText(status) {
    const statusMap = {
        'free': 'Свободен',
        'occupied': 'Занят',
        'reserved': 'Бронь'
    };
    return statusMap[status] || status;
}

function renderTablesManagement() {
    const container = document.getElementById('tablesManagement');
    let html = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Номер</th>
                    <th>Вместимость</th>
                    <th>Статус</th>
                    <th>Действия</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    tables.forEach(table => {
        html += `
            <tr>
                <td>Стол ${table.number}</td>
                <td>${table.capacity}</td>
                <td><span class="table-status ${table.status}">${getStatusText(table.status)}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn" onclick="editTable(${table.id})">Изменить</button>
                        <button class="action-btn delete" onclick="deleteTable(${table.id})">Удалить</button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function renderBookingsTable() {
    const container = document.getElementById('bookingsTable');
    let html = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Клиент</th>
                    <th>Телефон</th>
                    <th>Стол</th>
                    <th>Гости</th>
                    <th>Время</th>
                    <th>Статус</th>
                    <th>Действия</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    bookings.forEach(booking => {
        const table = tables.find(t => t.id === booking.table_id);
        html += `
            <tr>
                <td>${booking.customer_name}</td>
                <td>${booking.customer_phone}</td>
                <td>${table ? table.number : '-'}</td>
                <td>${booking.guests_count}</td>
                <td>${formatDateTime(booking.booking_time)}</td>
                <td>${booking.status}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn" onclick="editBooking(${booking.id})">Изменить</button>
                        <button class="action-btn delete" onclick="deleteBooking(${booking.id})">Удалить</button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function renderStaffTable() {
    const container = document.getElementById('staffTable');
    let html = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Имя</th>
                    <th>Логин</th>
                    <th>Роль</th>
                    <th>Действия</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    staff.forEach(member => {
        html += `
            <tr>
                <td>${member.name}</td>
                <td>${member.username}</td>
                <td>${getRoleText(member.role)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn" onclick="editStaff(${member.id})">Изменить</button>
                        <button class="action-btn delete" onclick="deleteStaff(${member.id})">Удалить</button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function getRoleText(role) {
    const roleMap = {
        'admin': 'Администратор',
        'waiter': 'Официант',
        'hostess': 'Хостес'
    };
    return roleMap[role] || role;
}

// ===== ХОСТЕС ПАНЕЛЬ =====
function initializeHostessPanel() {
    showHostessTab('tables');
    renderHostessTables();
}

function showHostessTab(tab) {
    // Скрыть все секции
    document.querySelectorAll('.hostess-section').forEach(s => s.classList.add('hidden'));
    
    // Удалить активный класс с всех вкладок
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    
    // Показать выбранную секцию
    document.getElementById('hostess' + tab.charAt(0).toUpperCase() + tab.slice(1)).classList.remove('hidden');
    
    // Добавить активный класс к выбранной вкладке
    event.target.classList.add('active');
    
    // Загрузить данные для вкладки
    switch(tab) {
        case 'tables':
            renderHostessTables();
            break;
        case 'bookings':
            renderHostessBookings();
            break;
    }
}

function renderHostessTables() {
    const container = document.getElementById('hostessTablesGrid');
    container.innerHTML = '';
    
    tables.forEach(table => {
        const tableCard = createTableCard(table);
        container.appendChild(tableCard);
    });
}

function renderHostessBookings() {
    renderBookingsTable(); // Используем ту же функцию, что и в админке
}

// ===== ОФИЦИАНТ ПАНЕЛЬ =====
function initializeWaiterPanel() {
    showWaiterSection('tableSelection');
    renderWaiterTables();
}

function showWaiterSection(section) {
    // Скрыть все секции
    document.querySelectorAll('.waiter-section').forEach(s => s.classList.add('hidden'));
    
    // Показать выбранную секцию
    document.getElementById(section).classList.remove('hidden');
    
    // Загрузить данные для секции
    switch(section) {
        case 'tableSelection':
            renderWaiterTables();
            break;
        case 'orderSection':
            renderMenu();
            renderGuestTabs();
            updateOrderDisplay();
            break;
    }
}

function renderWaiterTables() {
    const container = document.getElementById('waiterTablesGrid');
    container.innerHTML = '';
    
    // Показывать только свободные столы
    const availableTables = tables.filter(t => t.status === 'free');
    
    availableTables.forEach(table => {
        const tableCard = createTableCard(table);
        tableCard.onclick = () => selectTable(table);
        container.appendChild(tableCard);
    });
    
    if (availableTables.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #B0B0B0;">Нет свободных столов</p>';
    }
}

function selectTable(table) {
    currentTable = table;
    showWaiterSection('guestsSelection');
}

function backToTableSelection() {
    currentTable = null;
    showWaiterSection('tableSelection');
}

function selectGuests(count) {
    currentGuestsCount = count;
    currentGuestNumber = 1;
    
    // Инициализация заказов для каждого гостя
    orders = {};
    for (let i = 1; i <= count; i++) {
        orders[i] = [];
    }
    
    document.getElementById('currentTableNumber').textContent = currentTable.number;
    document.getElementById('currentGuestsCount').textContent = count;
    
    showWaiterSection('orderSection');
}

function backToGuestsSelection() {
    showWaiterSection('guestsSelection');
}

function renderGuestTabs() {
    const container = document.getElementById('guestTabs');
    container.innerHTML = '';
    
    for (let i = 1; i <= currentGuestsCount; i++) {
        const tab = document.createElement('div');
        tab.className = `guest-tab ${i === currentGuestNumber ? 'active' : ''}`;
        tab.textContent = `Гость ${i}`;
        tab.onclick = () => selectGuest(i);
        container.appendChild(tab);
    }
}

function selectGuest(guestNumber) {
    currentGuestNumber = guestNumber;
    
    // Обновить активную вкладку
    document.querySelectorAll('.guest-tab').forEach((tab, index) => {
        tab.classList.toggle('active', index + 1 === guestNumber);
    });
    
    document.getElementById('currentGuestNumber').textContent = guestNumber;
    updateOrderDisplay();
}

function renderMenu() {
    const container = document.getElementById('menuItems');
    container.innerHTML = '';
    
    menuItems.forEach(item => {
        const menuItem = createMenuItem(item);
        container.appendChild(menuItem);
    });
}

function createMenuItem(item) {
    const menuItem = document.createElement('div');
    menuItem.className = 'menu-item';
    menuItem.innerHTML = `
        <div class="menu-item-header">
            <div>
                <div class="menu-item-name">${item.name}</div>
                <div class="menu-item-category">${getCategoryText(item.category)}</div>
            </div>
            <div class="menu-item-price">${item.price} ₽</div>
        </div>
        <div class="menu-item-description">${item.description}</div>
    `;
    menuItem.onclick = () => addToOrder(item);
    return menuItem;
}

function getCategoryText(category) {
    const categoryMap = {
        'salads': 'Салаты',
        'soups': 'Супы',
        'hot': 'Горячие блюда',
        'drinks': 'Напитки'
    };
    return categoryMap[category] || category;
}

function addToOrder(item) {
    const existingItem = orders[currentGuestNumber].find(orderItem => orderItem.id === item.id);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        orders[currentGuestNumber].push({
            ...item,
            quantity: 1
        });
    }
    
    updateOrderDisplay();
}

function updateOrderDisplay() {
    const currentOrderItems = document.getElementById('currentOrderItems');
    currentOrderItems.innerHTML = '';
    
    const guestOrders = orders[currentGuestNumber] || [];
    let subtotal = 0;
    
    if (guestOrders.length === 0) {
        currentOrderItems.innerHTML = '<p style="text-align: center; color: #B0B0B0;">Нет заказов</p>';
    } else {
        guestOrders.forEach(item => {
            const orderItem = document.createElement('div');
            orderItem.className = 'order-item';
            orderItem.innerHTML = `
                <div class="order-item-info">
                    <div class="order-item-name">${item.name}</div>
                    <div class="order-item-quantity">${item.quantity} × ${item.price} ₽</div>
                </div>
                <div class="order-item-price">${item.quantity * item.price} ₽</div>
            `;
            currentOrderItems.appendChild(orderItem);
            subtotal += item.quantity * item.price;
        });
    }
    
    document.getElementById('subtotal').textContent = subtotal + ' ₽';
    
    // Обновить общую сумму
    updateTotalAmount();
}

function updateTotalAmount() {
    let total = 0;
    
    for (let i = 1; i <= currentGuestsCount; i++) {
        const guestOrders = orders[i] || [];
        guestOrders.forEach(item => {
            total += item.quantity * item.price;
        });
    }
    
    document.getElementById('totalAmount').textContent = total + ' ₽';
}

function selectPaymentType(type) {
    paymentType = type;
    
    // Обновить активную кнопку
    document.querySelectorAll('.payment-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

function submitOrder() {
    // Проверить, есть ли заказы
    let hasOrders = false;
    let allOrderItems = [];
    
    for (let i = 1; i <= currentGuestsCount; i++) {
        if (orders[i] && orders[i].length > 0) {
            hasOrders = true;
            allOrderItems = allOrderItems.concat(orders[i]);
        }
    }
    
    if (!hasOrders) {
        alert('Пожалуйста, добавьте блюда в заказ');
        return;
    }
    
    // Отправить заказ на кухню
    sendOrderToKitchen(currentTable.number, allOrderItems);
    
    // Показать подтверждение
    alert(`Заказ отправлен на кухню!\nСтол: ${currentTable.number}\nГостей: ${currentGuestsCount}\nТип оплаты: ${getPaymentTypeText(paymentType)}\nСумма: ${document.getElementById('totalAmount').textContent}`);
    
    // Сброс и возврат к выбору стола
    backToTableSelection();
}

function getPaymentTypeText(type) {
    const typeMap = {
        'single': 'Общий счет',
        'split': 'Раздельные счета',
        'half': '50/50'
    };
    return typeMap[type] || type;
}

// ===== МОДАЛЬНЫЕ ОКНА =====
function showAddTableModal() {
    document.getElementById('modalOverlay').classList.remove('hidden');
    document.getElementById('addTableModal').classList.remove('hidden');
}

function showAddBookingModal() {
    // Заполнить список столов
    const tableSelect = document.getElementById('bookingTable');
    tableSelect.innerHTML = '';
    
    tables.forEach(table => {
        const option = document.createElement('option');
        option.value = table.id;
        option.textContent = `Стол ${table.number} (${table.capacity} мест)`;
        tableSelect.appendChild(option);
    });
    
    document.getElementById('modalOverlay').classList.remove('hidden');
    document.getElementById('addBookingModal').classList.remove('hidden');
}

function showAddStaffModal() {
    document.getElementById('modalOverlay').classList.remove('hidden');
    document.getElementById('addStaffModal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('modalOverlay').classList.add('hidden');
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.add('hidden');
    });
}

// ===== ДОБАВЛЕНИЕ ЭЛЕМЕНТОВ =====
function addTable() {
    const number = parseInt(document.getElementById('tableNumber').value);
    const capacity = parseInt(document.getElementById('tableCapacity').value);
    
    if (!number || !capacity) {
        alert('Заполните все поля');
        return;
    }
    
    // Проверить, не существует ли уже такой стол
    if (tables.find(t => t.number === number)) {
        alert('Стол с таким номером уже существует');
        return;
    }
    
    const newTable = {
        id: Math.max(...tables.map(t => t.id)) + 1,
        number: number,
        capacity: capacity,
        status: 'free',
        last_status_change: new Date()
    };
    
    tables.push(newTable);
    
    // Обновить отображение
    updateAdminStats();
    renderAdminTables();
    renderTablesManagement();
    
    closeModal();
    
    // Очистить форму
    document.getElementById('tableNumber').value = '';
    document.getElementById('tableCapacity').value = '';
}

function addBooking() {
    const customerName = document.getElementById('customerName').value;
    const customerPhone = document.getElementById('customerPhone').value;
    const tableId = parseInt(document.getElementById('bookingTable').value);
    const guestsCount = parseInt(document.getElementById('bookingGuests').value);
    const bookingTime = document.getElementById('bookingTime').value;
    const duration = parseInt(document.getElementById('bookingDuration').value);
    
    if (!customerName || !tableId || !guestsCount || !bookingTime || !duration) {
        alert('Заполните все поля');
        return;
    }
    
    // Проверить, не забронирован ли стол на это время
    const bookingDate = new Date(bookingTime);
    const bookingEnd = new Date(bookingDate.getTime() + duration * 60 * 1000);
    
    const conflictingBooking = bookings.find(b => {
        if (b.table_id === tableId && b.status === 'confirmed') {
            const existingDate = new Date(b.booking_time);
            const existingEnd = new Date(existingDate.getTime() + (b.duration || 120) * 60 * 1000);
            
            return (bookingDate < existingEnd && bookingEnd > existingDate);
        }
        return false;
    });
    
    if (conflictingBooking) {
        alert('Стол уже забронирован на это время');
        return;
    }
    
    const newBooking = {
        id: Math.max(...bookings.map(b => b.id), 0) + 1,
        table_id: tableId,
        customer_name: customerName,
        customer_phone: customerPhone,
        guests_count: guestsCount,
        booking_time: bookingTime,
        duration: duration,
        status: 'confirmed'
    };
    
    bookings.push(newBooking);
    
    // Обновить статус стола
    const table = tables.find(t => t.id === tableId);
    if (table) {
        updateTableStatus(tableId, 'reserved');
    }
    
    // Обновить отображение
    updateAdminStats();
    renderBookingsTable();
    renderActivityLog();
    
    closeModal();
    
    // Очистить форму
    document.getElementById('customerName').value = '';
    document.getElementById('customerPhone').value = '';
    document.getElementById('bookingTable').value = '';
    document.getElementById('bookingGuests').value = '';
    document.getElementById('bookingTime').value = '';
    document.getElementById('bookingDuration').value = '120';
    
    // Сохранить состояние
    saveSessionState();
}

function addStaff() {
    const name = document.getElementById('staffName').value;
    const username = document.getElementById('staffUsername').value;
    const password = document.getElementById('staffPassword').value;
    const role = document.getElementById('staffRole').value;
    
    if (!name || !username || !password || !role) {
        alert('Заполните все поля');
        return;
    }
    
    const newStaff = {
        id: Math.max(...staff.map(s => s.id)) + 1,
        name: name,
        username: username,
        role: role
    };
    
    staff.push(newStaff);
    
    // Обновить отображение
    renderStaffTable();
    
    closeModal();
    
    // Очистить форму
    document.getElementById('staffName').value = '';
    document.getElementById('staffUsername').value = '';
    document.getElementById('staffPassword').value = '';
    document.getElementById('staffRole').value = 'waiter';
}

// ===== УДАЛЕНИЕ ЭЛЕМЕНТОВ =====
function deleteTable(id) {
    const table = tables.find(t => t.id === id);
    if (!table) {
        alert('Стол не найден');
        return;
    }
    
    if (confirm(`Вы уверены, что хотите удалить стол ${table.number}?`)) {
        // Проверить, есть ли активные заказы или брони на этот стол
        const activeBookings = bookings.filter(b => b.table_id === id && b.status === 'confirmed');
        const activeOrders = []; // В реальной системе здесь была бы проверка заказов
        
        if (activeBookings.length > 0) {
            alert(`Нельзя удалить стол ${table.number}. Есть активные бронирования.`);
            return;
        }
        
        // Удалить стол
        tables = tables.filter(t => t.id !== id);
        
        // Добавить запись в журнал активности
        const deleteEntry = {
            time: new Date(),
            tableNumber: table.number,
            action: 'deleted',
            message: `Стол ${table.number} был удален`
        };
        activityLog.unshift(deleteEntry);
        
        // Обновить отображение
        updateAdminStats();
        renderAdminTables();
        renderHostessTables();
        renderWaiterTables();
        renderTablesManagement();
        renderActivityLog();
        
        // Сохранить состояние
        saveSessionState();
    }
}

function deleteBooking(id) {
    if (confirm('Вы уверены, что хотите удалить эту бронь?')) {
        const booking = bookings.find(b => b.id === id);
        if (booking) {
            // Освободить стол
            const table = tables.find(t => t.id === booking.table_id);
            if (table) {
                table.status = 'free';
            }
        }
        
        bookings = bookings.filter(b => b.id !== id);
        updateAdminStats();
        renderAdminTables();
        renderBookingsTable();
    }
}

function deleteStaff(id) {
    if (confirm('Вы уверены, что хотите удалить этого сотрудника?')) {
        staff = staff.filter(s => s.id !== id);
        renderStaffTable();
    }
}

// ===== ПОИСК И ФИЛЬТР =====
function searchMenu() {
    const searchTerm = document.getElementById('menuSearch').value.toLowerCase();
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach(item => {
        const name = item.querySelector('.menu-item-name').textContent.toLowerCase();
        const description = item.querySelector('.menu-item-description').textContent.toLowerCase();
        
        if (name.includes(searchTerm) || description.includes(searchTerm)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function filterMenu(category) {
    // Обновить активную категорию
    document.querySelectorAll('.category').forEach(cat => {
        cat.classList.remove('active');
    });
    event.target.classList.add('active');
    
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach(item => {
        if (category === 'all') {
            item.style.display = 'block';
        } else {
            const itemCategory = item.querySelector('.menu-item-category').textContent.toLowerCase();
            const categoryMap = {
                'salads': 'салаты',
                'soups': 'супы',
                'hot': 'горячие',
                'drinks': 'напитки'
            };
            
            if (itemCategory.includes(categoryMap[category])) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        }
    });
}

// ===== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =====
function formatDateTime(dateTimeString) {
    const date = new Date(dateTimeString);
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('ru-RU', options);
}

// ===== ЗАГЛУШКИ ДЛЯ РЕДАКТИРОВАНИЯ =====
function editTable(id) {
    const table = tables.find(t => t.id === id);
    if (table) {
        // Заполнить форму данными стола
        document.getElementById('editTableId').value = table.id;
        document.getElementById('editTableNumber').value = table.number;
        document.getElementById('editTableCapacity').value = table.capacity;
        document.getElementById('editTableStatus').value = table.status;
        
        // Показать модальное окно
        document.getElementById('modalOverlay').classList.remove('hidden');
        document.getElementById('editTableModal').classList.remove('hidden');
    }
}

function updateTable() {
    const id = parseInt(document.getElementById('editTableId').value);
    const number = parseInt(document.getElementById('editTableNumber').value);
    const capacity = parseInt(document.getElementById('editTableCapacity').value);
    const status = document.getElementById('editTableStatus').value;
    
    if (!number || !capacity || !status) {
        alert('Заполните все поля');
        return;
    }
    
    const table = tables.find(t => t.id === id);
    if (table) {
        const oldStatus = table.status;
        
        // Проверить, не существует ли уже такой номер (для другого стола)
        const existingTable = tables.find(t => t.number === number && t.id !== id);
        if (existingTable) {
            alert('Стол с таким номером уже существует');
            return;
        }
        
        // Обновить данные стола
        table.number = number;
        table.capacity = capacity;
        
        // Если статус изменился, добавить запись в журнал
        if (oldStatus !== status) {
            addActivityLogEntry(table.number, status);
        }
        
        table.status = status;
        table.last_status_change = new Date();
        
        // Обновить отображение
        updateAdminStats();
        renderAdminTables();
        renderHostessTables();
        renderWaiterTables();
        renderTablesManagement();
        renderActivityLog();
        
        closeModal();
        
        // Очистить форму
        document.getElementById('editTableId').value = '';
        document.getElementById('editTableNumber').value = '';
        document.getElementById('editTableCapacity').value = '';
        document.getElementById('editTableStatus').value = 'free';
    }
}

function editBooking(id) {
    const booking = bookings.find(b => b.id === id);
    if (booking) {
        // Заполнить форму данными брони
        document.getElementById('editBookingId').value = booking.id;
        document.getElementById('editCustomerName').value = booking.customer_name;
        document.getElementById('editCustomerPhone').value = booking.customer_phone || '';
        document.getElementById('editBookingGuests').value = booking.guests_count;
        document.getElementById('editBookingTime').value = booking.booking_time;
        document.getElementById('editBookingDuration').value = booking.duration || 120;
        document.getElementById('editBookingStatus').value = booking.status;
        
        // Заполнить список столов
        const tableSelect = document.getElementById('editBookingTable');
        tableSelect.innerHTML = '';
        tables.forEach(table => {
            const option = document.createElement('option');
            option.value = table.id;
            option.textContent = `Стол ${table.number} (${table.capacity} мест)`;
            option.selected = table.id === booking.table_id;
            tableSelect.appendChild(option);
        });
        
        // Показать модальное окно
        document.getElementById('modalOverlay').classList.remove('hidden');
        document.getElementById('editBookingModal').classList.remove('hidden');
    }
}

function updateBooking() {
    const id = parseInt(document.getElementById('editBookingId').value);
    const customerName = document.getElementById('editCustomerName').value;
    const customerPhone = document.getElementById('editCustomerPhone').value;
    const tableId = parseInt(document.getElementById('editBookingTable').value);
    const guestsCount = parseInt(document.getElementById('editBookingGuests').value);
    const bookingTime = document.getElementById('editBookingTime').value;
    const duration = parseInt(document.getElementById('editBookingDuration').value);
    const status = document.getElementById('editBookingStatus').value;
    
    if (!customerName || !tableId || !guestsCount || !bookingTime || !duration || !status) {
        alert('Заполните все поля');
        return;
    }
    
    const booking = bookings.find(b => b.id === id);
    if (booking) {
        const oldStatus = booking.status;
        const oldTableId = booking.table_id;
        
        // Обновить данные брони
        booking.customer_name = customerName;
        booking.customer_phone = customerPhone;
        booking.table_id = tableId;
        booking.guests_count = guestsCount;
        booking.booking_time = bookingTime;
        booking.duration = duration;
        booking.status = status;
        
        // Обновить статус столов при необходимости
        const oldTable = tables.find(t => t.id === oldTableId);
        const newTable = tables.find(t => t.id === tableId);
        
        // Если статус изменился на cancelled/completed, освободить стол
        if ((status === 'cancelled' || status === 'completed') && oldTable) {
            oldTable.status = 'free';
            oldTable.last_status_change = new Date();
            addActivityLogEntry(oldTable.number, 'free');
        }
        
        // Если статус изменился на confirmed, забронировать стол
        if (status === 'confirmed' && newTable && oldStatus !== 'confirmed') {
            newTable.status = 'reserved';
            newTable.last_status_change = new Date();
            addActivityLogEntry(newTable.number, 'reserved');
        }
        
        // Обновить отображение
        updateAdminStats();
        renderAdminTables();
        renderBookingsTable();
        renderActivityLog();
        
        closeModal();
        
        // Очистить форму
        document.getElementById('editBookingId').value = '';
        document.getElementById('editCustomerName').value = '';
        document.getElementById('editCustomerPhone').value = '';
        document.getElementById('editBookingGuests').value = '';
        document.getElementById('editBookingTime').value = '';
        document.getElementById('editBookingDuration').value = '120';
        document.getElementById('editBookingStatus').value = 'pending';
    }
}

function showReportModal() {
    console.log('Opening report modal...');
    const overlay = document.getElementById('modalOverlay');
    const modal = document.getElementById('reportModal');
    
    if (!overlay) {
        console.error('modalOverlay not found');
        return;
    }
    
    if (!modal) {
        console.error('reportModal not found');
        return;
    }
    
    overlay.classList.remove('hidden');
    modal.classList.remove('hidden');
    updateReport();
    console.log('Report modal opened successfully');
}

function updateReport() {
    console.log('Updating report...');
    
    const periodSelect = document.getElementById('reportPeriod');
    const typeSelect = document.getElementById('reportType');
    
    if (!periodSelect || !typeSelect) {
        console.error('Report controls not found');
        return;
    }
    
    const period = periodSelect.value;
    const type = typeSelect.value;
    
    console.log('Period:', period, 'Type:', type);
    
    // Генерация тестовых данных для отчета
    const data = generateReportData(period, type);
    
    // Отрисовка графика
    drawChart(data);
    
    // Обновление статистики
    updateReportStats(data);
    
    console.log('Report updated successfully');
}

function generateReportData(period, type) {
    let labels = [];
    let values = [];
    
    const now = new Date();
    
    switch(period) {
        case 'day':
            // Данные за 24 часа
            for (let i = 0; i < 24; i++) {
                labels.push(`${i}:00`);
                values.push(Math.floor(Math.random() * 100) + 50);
            }
            break;
        case 'week':
            // Данные за 7 дней
            const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
            for (let i = 0; i < 7; i++) {
                labels.push(days[i]);
                values.push(Math.floor(Math.random() * 1000) + 500);
            }
            break;
        case 'month':
            // Данные за 30 дней
            for (let i = 1; i <= 30; i++) {
                labels.push(`${i} янв`);
                values.push(Math.floor(Math.random() * 2000) + 1000);
            }
            break;
        case 'year':
            // Данные за 12 месяцев
            const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
            for (let i = 0; i < 12; i++) {
                labels.push(months[i]);
                values.push(Math.floor(Math.random() * 50000) + 30000);
            }
            break;
    }
    
    // Корректировка значений в зависимости от типа отчета
    switch(type) {
        case 'revenue':
            // Доходы в рублях
            values = values.map(v => v * 100);
            break;
        case 'tables':
            // Загрузка столов в процентах
            values = values.map(v => Math.min(100, Math.floor(v / 10)));
            break;
        case 'bookings':
            // Количество бронирований
            values = values.map(v => Math.floor(v / 20));
            break;
    }
    
    return { labels, values };
}

function drawChart(data) {
    const canvas = document.getElementById('reportChart');
    const ctx = canvas.getContext('2d');
    
    // Очистка canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Настройки графика
    const padding = 40;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;
    
    // Поиск максимального значения
    const maxValue = Math.max(...data.values);
    const scale = chartHeight / maxValue;
    
    // Отрисовка осей
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvas.height - padding);
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.stroke();
    
    // Отрисовка данных
    const barWidth = chartWidth / data.values.length;
    
    data.values.forEach((value, index) => {
        const barHeight = value * scale;
        const x = padding + index * barWidth + barWidth * 0.1;
        const y = canvas.height - padding - barHeight;
        const width = barWidth * 0.8;
        
        // Отрисовка столбца
        ctx.fillStyle = '#C7A86D';
        ctx.fillRect(x, y, width, barHeight);
        
        // Отрисовка значения
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(value, x + width / 2, y - 5);
        
        // Отрисовка подписи (только для некоторых, чтобы не было тесно)
        if (data.labels.length <= 12 || index % Math.ceil(data.labels.length / 12) === 0) {
            ctx.save();
            ctx.translate(x + width / 2, canvas.height - padding + 15);
            ctx.rotate(-Math.PI / 4);
            ctx.textAlign = 'right';
            ctx.fillText(data.labels[index], 0, 0);
            ctx.restore();
        }
    });
}

function updateReportStats(data) {
    const total = data.values.reduce((sum, val) => sum + val, 0);
    const average = Math.floor(total / data.values.length);
    const maximum = Math.max(...data.values);
    
    document.getElementById('reportTotal').textContent = total.toLocaleString('ru-RU');
    document.getElementById('reportAverage').textContent = average.toLocaleString('ru-RU');
    document.getElementById('reportMaximum').textContent = maximum.toLocaleString('ru-RU');
}

// ===== ГЛОБАЛЬНЫЕ ФУНКЦИИ =====
// Сделать функции доступными глобально
window.showReportModal = showReportModal;
window.updateReport = updateReport;
window.closeModal = closeModal;
window.refreshCurrentPage = refreshCurrentPage;
window.selectRole = selectRole;
window.logout = logout;
window.submitOrder = submitOrder;
window.markItemReady = markItemReady;

// ===== ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ =====
document.addEventListener('DOMContentLoaded', function() {
    restoreSessionState();
});
