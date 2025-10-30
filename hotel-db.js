// hotel-db.js
// Универсальный модуль для управления БД отеля через LocalStorage

const DB_KEY = 'hotel_db_data_v1';
const demoRooms = [
    {id: 1, number: '101', floor: 1, type: 'Стандарт', status: 'free', guests: [], checkin: '', checkout: ''},
    {id: 2, number: '205', floor: 2, type: 'Делюкс', status: 'occupied', guests: [1], checkin: '2024-03-15', checkout: '2024-03-20'},
    {id: 3, number: '312', floor: 3, type: 'Люкс', status: 'occupied', guests: [2], checkin: '2024-03-10', checkout: '2024-03-18'},
    {id: 4, number: '408', floor: 4, type: 'Стандарт', status: 'cleaning', guests: [], checkin: '', checkout: ''},
    {id: 5, number: '501', floor: 5, type: 'Апартаменты', status: 'free', guests: [], checkin: '', checkout: ''},
    {id: 6, number: '715', floor: 7, type: 'Люкс', status: 'occupied', guests: [3], checkin: '2024-03-12', checkout: '2024-03-22'},
];
const demoGuests = [
    {id: 1, name: 'Петров Петр Петрович', phone: '+7 (999) 111-22-33', document: '45 12 332211', birthdate: '', nationality: 'Россия'},
    {id: 2, name: 'Сидорова Анна Ивановна', phone: '+7 (999) 222-33-44', document: '45 13 445566', birthdate: '', nationality: 'Россия'},
    {id: 3, name: 'Кузнецов Александр Сергеевич', phone: '+7 (999) 333-44-55', document: '45 14 778899', birthdate: '', nationality: 'Россия'},
];

function loadDB() {
    let db = localStorage.getItem(DB_KEY);
    if (!db) {
        db = JSON.stringify({rooms: demoRooms, guests: demoGuests, nextRoomId: 7, nextGuestId: 4});
        localStorage.setItem(DB_KEY, db);
    }
    return JSON.parse(localStorage.getItem(DB_KEY));
}
function saveDB(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
}
const hotelDB = {
    getRooms() {
        return loadDB().rooms;
    },
    getRoom(id) {
        return this.getRooms().find(r => r.id == id || r.number == id);
    },
    addRoom(room) {
        const db = loadDB();
        room.id = db.nextRoomId++;
        db.rooms.push(room);
        saveDB(db);
        return room.id;
    },
    updateRoom(id, update) {
        const db = loadDB();
        const idx = db.rooms.findIndex(r => r.id == id || r.number == id);
        if (idx < 0) return false;
        db.rooms[idx] = {...db.rooms[idx], ...update};
        saveDB(db);
        return true;
    },
    deleteRoom(id) {
        const db = loadDB();
        db.rooms = db.rooms.filter(r => r.id != id && r.number != id);
        saveDB(db);
    },
    getGuests() {
        return loadDB().guests;
    },
    getGuest(id) {
        return this.getGuests().find(g => g.id == id || g.document == id);
    },
    addGuest(guest) {
        const db = loadDB();
        guest.id = db.nextGuestId++;
        db.guests.push(guest);
        saveDB(db);
        return guest.id;
    },
    updateGuest(id, update) {
        const db = loadDB();
        const idx = db.guests.findIndex(g => g.id == id || g.document == id);
        if (idx < 0) return false;
        db.guests[idx] = {...db.guests[idx], ...update};
        saveDB(db);
        return true;
    },
    deleteGuest(id) {
        const db = loadDB();
        db.guests = db.guests.filter(g => g.id != id && g.document != id);
        saveDB(db);
    },
    // Заселение: обновить комнату, добавить гостя если его нет
    checkIn(guest, roomId, dates) {
        const db = loadDB();
        // Найти комнату
        const roomIdx = db.rooms.findIndex(r => r.id == roomId || r.number == roomId);
        if (roomIdx === -1) return {error: 'Room not found'};
        const room = db.rooms[roomIdx];
        // Только в свободную
        if (room.status !== 'free') return {error: 'Комната занята'};
        // Проверим гостя
        let guestId = guest.id;
        if (!guestId) {
            // поиск по паспорту
            const exists = db.guests.find(g => g.document === guest.document);
            if (exists) guestId = exists.id;
            else {
                guestId = db.nextGuestId++;
                guest.id = guestId;
                db.guests.push(guest);
            }
        }
        db.rooms[roomIdx] = {...room, status: 'occupied', guests: [guestId], checkin: dates.checkin, checkout: dates.checkout};
        saveDB(db);
        return {success: true};
    },
    // Выселение/освобождение комнаты
    checkOut(roomId) {
        const db = loadDB();
        const idx = db.rooms.findIndex(r => r.id == roomId || r.number == roomId);
        if (idx === -1) return {error: 'Wrong room'};
        db.rooms[idx] = {...db.rooms[idx], status: 'free', guests: [], checkin: '', checkout: ''};
        saveDB(db);
        return {success: true};
    }
};

window.hotelDB = hotelDB;

