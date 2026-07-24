// Storage Key
const STORAGE_KEY = 'contact_hub_data';

// State
let contacts = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// DOM Elements
const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');
const contactModal = document.getElementById('contactModal');
const contactForm = document.getElementById('contactForm');

const contactIdInput = document.getElementById('contactId');
const nameInput = document.getElementById('nameInput');
const phoneInput = document.getElementById('phoneInput');
const emailInput = document.getElementById('emailInput');
const favInput = document.getElementById('favInput');
const emergencyInput = document.getElementById('emergencyInput');

const searchInput = document.getElementById('searchInput');
const contactsList = document.getElementById('contactsList');
const favSidebarList = document.getElementById('favSidebarList');
const emergencySidebarList = document.getElementById('emergencySidebarList');

const emptyState = document.getElementById('emptyState');
const favEmpty = document.getElementById('favEmpty');
const emergencyEmpty = document.getElementById('emergencyEmpty');

const modalTitle = document.getElementById('modalTitle');
const totalCountEl = document.getElementById('totalCount');
const favCountEl = document.getElementById('favCount');
const emergencyCountEl = document.getElementById('emergencyCount');
const manageSubtitle = document.getElementById('manageSubtitle');

// Display / Hide Modal
function openModal(editMode = false, contact = null) {
  contactModal.style.display = 'flex';
  if (editMode && contact) {
    modalTitle.textContent = 'Edit Contact';
    contactIdInput.value = contact.id;
    nameInput.value = contact.name;
    phoneInput.value = contact.phone;
    emailInput.value = contact.email;
    favInput.checked = contact.isFav;
    emergencyInput.checked = contact.isEmergency;
  } else {
    modalTitle.textContent = 'Add New Contact';
    contactForm.reset();
    contactIdInput.value = '';
  }
}

function closeModal() {
  contactModal.style.display = 'none';
  contactForm.reset();
}

// Save Data to LocalStorage
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  render();
}

// Validation
function validateInputs(name, phone, email) {
  if (!name.trim()) {
    alert('Please enter a valid name.');
    return false;
  }
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;
  if (!phoneRegex.test(phone) || phone.trim().length < 3) {
    alert('Please enter a valid phone number.');
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    alert('Please enter a valid email address.');
    return false;
  }
  return true;
}

// Add / Update
contactForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const id = contactIdInput.value;
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const email = emailInput.value.trim();
  const isFav = favInput.checked;
  const isEmergency = emergencyInput.checked;

  if (!validateInputs(name, phone, email)) return;

  if (id) {
    contacts = contacts.map(c => c.id === id ? { id, name, phone, email, isFav, isEmergency } : c);
    alert('Contact updated successfully!');
  } else {
    const newContact = {
      id: Date.now().toString(),
      name,
      phone,
      email,
      isFav,
      isEmergency
    };
    contacts.push(newContact);
    alert('Contact added successfully!');
  }

  saveData();
  closeModal();
});

// Delete
function deleteContact(id) {
  if (confirm('Are you sure you want to delete this contact?')) {
    contacts = contacts.filter(c => c.id !== id);
    saveData();
    alert('Contact deleted successfully!');
  }
}

// Toggle Favorite Flag
function toggleFavorite(id) {
  contacts = contacts.map(c => {
    if (c.id === id) {
      const updatedFav = !c.isFav;
      if (!updatedFav) {
        alert('Removed contact from favorites list!');
      }
      return { ...c, isFav: updatedFav };
    }
    return c;
  });
  saveData();
}

// Update Counts and Metrics
function updateMetrics() {
  const total = contacts.length;
  const favs = contacts.filter(c => c.isFav).length;
  const emergency = contacts.filter(c => c.isEmergency).length;

  totalCountEl.textContent = total;
  favCountEl.textContent = favs;
  emergencyCountEl.textContent = emergency;
  manageSubtitle.textContent = `Manage and organize your ${total} contacts`;
}

// Render Interface
function render() {
  updateMetrics();
  const query = searchInput.value.toLowerCase().trim();

  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(query) ||
    c.phone.toLowerCase().includes(query) ||
    c.email.toLowerCase().includes(query)
  );

  // Render Main Contacts List
  contactsList.innerHTML = '';
  if (filteredContacts.length === 0) {
    emptyState.style.display = 'flex';
  } else {
    emptyState.style.display = 'none';

    filteredContacts.forEach(contact => {
      const card = document.createElement('div');
      card.className = 'contact-card';

      const initial = contact.name.charAt(0).toUpperCase();

      card.innerHTML = `
        <div class="contact-details">
          <div class="contact-avatar">${initial}</div>
          <div>
            <div class="contact-name">${contact.name}</div>
            <div class="contact-meta">
              <span>${contact.phone}</span>
              ${contact.isEmergency ? '<span class="badge-emergency">Emergency</span>' : ''}
            </div>
          </div>
        </div>
        <div class="contact-actions">
          <a href="tel:${contact.phone}" class="action-btn call" title="Call"><i class="fa-solid fa-phone"></i></a>
          <a href="mailto:${contact.email}" class="action-btn email" title="Email"><i class="fa-solid fa-envelope"></i></a>
          <button class="action-btn fav ${contact.isFav ? 'active' : ''}" onclick="toggleFavorite('${contact.id}')" title="Toggle Favorite">
            <i class="fa-solid fa-star"></i>
          </button>
          <button class="action-btn" onclick="editContact('${contact.id}')" title="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="action-btn delete" onclick="deleteContact('${contact.id}')" title="Delete"><i class="fa-solid fa-trash"></i></button>
        </div>
      `;
      contactsList.appendChild(card);
    });
  }

  // Render Favorites Sidebar Panel List
  const favoriteContacts = contacts.filter(c => c.isFav);
  favSidebarList.innerHTML = '';
  if (favoriteContacts.length === 0) {
    favEmpty.style.display = 'block';
  } else {
    favEmpty.style.display = 'none';
    favoriteContacts.forEach(contact => {
      const miniCard = document.createElement('div');
      miniCard.className = 'mini-card';
      miniCard.innerHTML = `
        <div class="contact-details">
          <div class="contact-avatar" style="width:32px; height:32px; font-size:12px;">${contact.name.charAt(0).toUpperCase()}</div>
          <div>
            <div class="contact-name" style="font-size:13px;">${contact.name}</div>
            <div class="contact-meta" style="font-size:11px;">${contact.phone}</div>
          </div>
        </div>
        <div class="contact-actions">
          <a href="tel:${contact.phone}" class="action-btn call" style="width:28px; height:28px; font-size:11px;"><i class="fa-solid fa-phone"></i></a>
          <button class="action-btn delete" style="width:28px; height:28px; font-size:11px;" onclick="toggleFavorite('${contact.id}')" title="Remove from Favorites"><i class="fa-solid fa-trash"></i></button>
        </div>
      `;
      favSidebarList.appendChild(miniCard);
    });
  }

  // Render Emergency Sidebar Panel List
  const emergencyContacts = contacts.filter(c => c.isEmergency);
  emergencySidebarList.innerHTML = '';
  if (emergencyContacts.length === 0) {
    emergencyEmpty.style.display = 'block';
  } else {
    emergencyEmpty.style.display = 'none';
    emergencyContacts.forEach(contact => {
      const miniCard = document.createElement('div');
      miniCard.className = 'mini-card';
      miniCard.innerHTML = `
        <div class="contact-details">
          <div class="contact-avatar" style="width:32px; height:32px; font-size:12px;">${contact.name.charAt(0).toUpperCase()}</div>
          <div>
            <div class="contact-name" style="font-size:13px;">${contact.name}</div>
            <div class="contact-meta" style="font-size:11px;">${contact.phone}</div>
          </div>
        </div>
        <div class="contact-actions">
          <a href="tel:${contact.phone}" class="action-btn call" style="width:28px; height:28px; font-size:11px;"><i class="fa-solid fa-phone"></i></a>
        </div>
      `;
      emergencySidebarList.appendChild(miniCard);
    });
  }
}

function editContact(id) {
  const contact = contacts.find(c => c.id === id);
  if (contact) openModal(true, contact);
}

// Event Listeners
openModalBtn.addEventListener('click', () => openModal(false));
closeModalBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
searchInput.addEventListener('input', render);

// Initial render call
render();