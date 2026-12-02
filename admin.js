document.addEventListener('DOMContentLoaded', () => {
    const dashboard = document.getElementById('dashboard');
    const logoutBtn = document.getElementById('logout-btn');
    
    const tableBody = document.getElementById('user-table-body');
    const noData = document.getElementById('no-data');
    const searchInput = document.getElementById('search-user');
    const filterStatus = document.getElementById('filter-status');
    const sortBy = document.getElementById('sort-by');
    const resetBtn = document.getElementById('reset-data');

    // CHECK AUTH - Redirect to login if not authenticated
    if (localStorage.getItem('adminSession') !== 'true') {
        window.location.href = "index.html";
        return;
    }

    // Initialize Dashboard
    loadData();

    // LOGOUT LOGIC
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('adminSession');
        window.location.href = "index.html";
    });

    function loadData() {
        let users = JSON.parse(localStorage.getItem('users')) || [];
        
        // Calculate Stats
        calculateStats(users);

        // Apply Filters & Sort
        let filteredUsers = applyFilters(users);
        renderTable(filteredUsers);
    }

    function calculateStats(users) {
        const total = users.length;
        const completed = users.filter(u => u.completed).length;
        const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        const completedUsers = users.filter(u => u.completed);
        const avgMoves = completedUsers.length > 0 
            ? Math.round(completedUsers.reduce((sum, u) => sum + u.moves, 0) / completedUsers.length) 
            : 0;

        let bestTimeStr = "--:--";
        if (completedUsers.length > 0) {
            const sortedByTime = [...completedUsers].sort((a, b) => timeToSeconds(a.time) - timeToSeconds(b.time));
            bestTimeStr = sortedByTime[0].time;
        }

        document.getElementById('stat-total').textContent = total;
        document.getElementById('stat-rate').textContent = rate + '%';
        document.getElementById('stat-moves').textContent = avgMoves;
        document.getElementById('stat-time').textContent = bestTimeStr;
        document.getElementById('total-users-label').textContent = `Total Sessions Recorded: ${total}`;
    }

    function applyFilters(users) {
        let query = searchInput.value.toLowerCase();
        let status = filterStatus.value;
        let sort = sortBy.value;

        // Search & Status Filter
        let result = users.filter(u => {
            const matchesSearch = u.username.toLowerCase().includes(query);
            const matchesStatus = (status === 'all') || 
                                 (status === 'completed' && u.completed) || 
                                 (status === 'incomplete' && !u.completed);
            return matchesSearch && matchesStatus;
        });

        // Sorting
        result.sort((a, b) => {
            if (sort === 'latest') {
                return new Date(b.timestamp || 0) - new Date(a.timestamp || 0);
            }
            if (sort === 'moves-asc') {
                return a.moves - b.moves;
            }
            if (sort === 'time-asc') {
                return timeToSeconds(a.time) - timeToSeconds(b.time);
            }
            return 0;
        });

        return result;
    }

    function renderTable(users) {
        tableBody.innerHTML = '';
        
        if (users.length === 0) {
            noData.classList.remove('hidden');
            return;
        }
        
        noData.classList.add('hidden');

        users.forEach(user => {
            const row = document.createElement('tr');
            
            const statusClass = user.completed ? 'completed' : 'incomplete';
            const statusIcon = user.completed ? '✅' : '❌';
            const statusText = user.completed ? 'Completed' : 'Incomplete';
            
            const date = user.timestamp ? new Date(user.timestamp).toLocaleDateString() : 'N/A';

            row.innerHTML = `
                <td><strong>${user.username}</strong></td>
                <td>
                    <span class="status-badge ${statusClass}">
                        ${statusIcon} ${statusText}
                    </span>
                </td>
                <td>${user.moves}</td>
                <td>${user.time}</td>
                <td style="color: var(--text-secondary); font-size: 0.75rem;">${date}</td>
            `;
            tableBody.appendChild(row);
        });
    }

    // HELPERS
    function timeToSeconds(timeStr) {
        if (!timeStr || timeStr === "00:00" || timeStr === "--:--") return 999999;
        const [m, s] = timeStr.split(':').map(Number);
        return (m * 60) + s;
    }

    // EVENTS
    [searchInput, filterStatus, sortBy].forEach(el => {
        el.addEventListener('input', loadData);
    });

    resetBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear ALL user data? This cannot be undone.')) {
            localStorage.removeItem('users');
            loadData();
        }
    });

    // Refresh every 30s in case data changes in another tab
    setInterval(loadData, 30000);
});
