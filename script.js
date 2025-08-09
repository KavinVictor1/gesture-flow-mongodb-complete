// Custom cursor follows mouse position with subtle scale on hover over links
const customCursor = document.getElementById('customCursor');

window.addEventListener('mousemove', e => {
  customCursor.style.top = e.clientY + 'px';
  customCursor.style.left = e.clientX + 'px';
});

const links = document.querySelectorAll('a, button');
links.forEach(link => {
  link.addEventListener('mouseenter', () => customCursor.classList.add('active'));
  link.addEventListener('mouseleave', () => customCursor.classList.remove('active'));
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href && href !== '#' && href.length > 1) {
      e.preventDefault();
      try {
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      } catch (error) {
        console.warn('Invalid selector:', href);
      }
    }
  });
});

// Gesture simulation demo
const gestureArea = document.getElementById('gestureArea');
const thumbCircle = document.getElementById('thumbCircle');
const indexCircle = document.getElementById('indexCircle');

if (gestureArea && thumbCircle && indexCircle) {
  gestureArea.addEventListener('mousemove', e => {
    const rect = gestureArea.getBoundingClientRect();
    let xPos = e.clientX - rect.left;
    if (xPos < 0) xPos = 0;
    if (xPos > rect.width) xPos = rect.width;

    // Map xPos to distance between two circles
    const minDist = 40;
    const maxDist = 200;
    const dist = minDist + (maxDist - minDist) * (xPos / rect.width);

    // Position thumb and index circles vertically centered
    const centerY = rect.height / 2;

    // Index circle fixed on left, thumb circle on right with dynamic distance
    const indexX = rect.width / 2 - dist / 2;
    const thumbX = rect.width / 2 + dist / 2;

    indexCircle.style.transform = `translate(${indexX - 24}px, ${centerY - 24}px)`;
    thumbCircle.style.transform = `translate(${thumbX - 24}px, ${centerY - 24}px)`;

    // Change color based on distance to simulate gesture feedback
    const colorRatio = (dist - minDist) / (maxDist - minDist);
    indexCircle.style.backgroundColor = `rgba(167, 180, 252, ${0.4 + 0.6 * (1 - colorRatio)})`;
    thumbCircle.style.backgroundColor = `rgba(129, 140, 248, ${0.4 + 0.6 * colorRatio})`;
    indexCircle.style.boxShadow = `0 0 20px rgba(167, 180, 252, ${0.6 + 0.4 * (1 - colorRatio)})`;
    thumbCircle.style.boxShadow = `0 0 20px rgba(129, 140, 248, ${0.6 + 0.4 * colorRatio})`;
  });

  gestureArea.addEventListener('mouseleave', () => {
    // Reset circles to default position when mouse leaves
    const rect = gestureArea.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    indexCircle.style.transform = `translate(${centerX - 80 - 24}px, ${centerY - 24}px)`;
    thumbCircle.style.transform = `translate(${centerX + 80 - 24}px, ${centerY - 24}px)`;
    indexCircle.style.backgroundColor = 'rgba(167, 180, 252, 1)';
    thumbCircle.style.backgroundColor = 'rgba(129, 140, 248, 1)';
    indexCircle.style.boxShadow = '0 0 20px rgba(167, 180, 252, 1)';
    thumbCircle.style.boxShadow = '0 0 20px rgba(129, 140, 248, 1)';
  });

  // Initialize positions on page load
  window.addEventListener('load', () => {
    const rect = gestureArea.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    indexCircle.style.transform = `translate(${centerX - 80 - 24}px, ${centerY - 24}px)`;
    thumbCircle.style.transform = `translate(${centerX + 80 - 24}px, ${centerY - 24}px)`;
  });
}

// Feature cards animation on scroll
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Apply animation to feature cards
document.querySelectorAll('.feature-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(card);
});

// Download animation functionality
function triggerDownloadAnimation() {
  const overlay = document.getElementById('downloadOverlay');
  const status = document.querySelector('.download-status');

  // Show the overlay
  overlay.classList.add('active');

  // Disable scrolling
  document.body.style.overflow = 'hidden';

  // Animation sequence
  const statuses = [
    'Initializing download...',
    'Connecting to server...',
    'Preparing source code package...',
    'Compressing files...',
    'Almost ready...',
    'Download starting!'
  ];

  let currentStatus = 0;
  const statusInterval = setInterval(() => {
    if (currentStatus < statuses.length) {
      status.textContent = statuses[currentStatus];
      currentStatus++;
    }
  }, 600);

  // Start actual download after animation
  setTimeout(() => {
    clearInterval(statusInterval);
    
    // Create download link and trigger download
    const downloadLink = document.createElement('a');
    downloadLink.href = '/api/download';
    downloadLink.download = 'gesture-flow-source-code.zip';
    downloadLink.style.display = 'none';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    
    // Hide overlay
    overlay.classList.remove('active');
    document.body.style.overflow = 'auto';

    // Show success notification
    showNotification('🎉 Source code downloaded! Check your downloads folder.');
  }, 3500);
}

// Legacy download functionality (keeping for compatibility)
function handleDownload() {
  triggerDownloadAnimation();
}

// Notification system
function showNotification(message) {
  // Remove existing notification if any
  const existingNotification = document.querySelector('.notification');
  if (existingNotification) {
    existingNotification.remove();
  }

  // Create notification element
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    background: linear-gradient(90deg, #6366f1, #4f46e5);
    color: white;
    padding: 1rem 1.5rem;
    border-radius: 0.5rem;
    box-shadow: 0 10px 30px rgba(99,102,241,0.5);
    z-index: 1000;
    font-weight: 600;
    max-width: 300px;
    transform: translateX(100%);
    transition: transform 0.3s ease;
  `;

  document.body.appendChild(notification);

  // Animate in
  setTimeout(() => {
    notification.style.transform = 'translateX(0)';
  }, 100);

  // Remove after 4 seconds
  setTimeout(() => {
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 4000);
}

// Header background on scroll
window.addEventListener('scroll', () => {
  const header = document.querySelector('.header');
  if (window.scrollY > 50) {
    header.style.background = 'rgba(17, 24, 39, 0.95)';
  } else {
    header.style.background = 'rgba(17, 24, 39, 0.8)';
  }
});

// Authentication and user session management
function checkUserAuthentication() {
  const isLoggedIn = localStorage.getItem('userLoggedIn');
  const hasVisited = localStorage.getItem('hasVisitedBefore');
  const userEmail = localStorage.getItem('userEmail');
  const userName = localStorage.getItem('userName');

  const loginButton = document.getElementById('loginButton');
  const welcomeModal = document.getElementById('welcomeModal');
  const userWelcome = document.getElementById('userWelcome');
  const welcomeMessage = document.getElementById('welcomeMessage');

  if (isLoggedIn === 'true') {
    // User is logged in - update login button and show welcome
    if (loginButton) {
      loginButton.textContent = `👋 ${userName || userEmail || 'User'}`;
      loginButton.onclick = (e) => {
        e.preventDefault();
        showUserMenu();
      };
    }

    // Show welcome back message
    if (userWelcome && welcomeMessage) {
      welcomeMessage.textContent = `Welcome back, ${userName || 'User'}! 🎉`;
      userWelcome.classList.add('active');

      // Hide welcome message after 4 seconds
      setTimeout(() => {
        userWelcome.classList.remove('active');
      }, 4000);
    }
  } else if (!hasVisited) {
    // First time visitor - show welcome modal
    if (welcomeModal) {
      setTimeout(() => {
        welcomeModal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }, 1000);
    }
  }
}

// Continue as guest function
function continueAsGuest() {
  const welcomeModal = document.getElementById('welcomeModal');
  localStorage.setItem('hasVisitedBefore', 'true');

  if (welcomeModal) {
    welcomeModal.classList.remove('active');
    document.body.style.overflow = 'auto';
  }

  showNotification('👋 Welcome! You can sign in anytime to save your preferences.');
}

// Show user menu for logged in users
function showUserMenu() {
  const userEmail = localStorage.getItem('userEmail');
  const userName = localStorage.getItem('userName');

  const menu = document.createElement('div');
  menu.className = 'user-menu';
  menu.innerHTML = `
    <div class="user-menu-content">
      <h3>Account Menu</h3>
      <p><strong>${userName || 'User'}</strong></p>
      <p>${userEmail}</p>
      <hr style="margin: 1rem 0; border-color: rgba(99, 102, 241, 0.3);">
      <button onclick="showProfile()" class="menu-btn">👤 Profile</button>
      <button onclick="showSettings()" class="menu-btn">⚙️ Settings</button>
      <button onclick="showGestures()" class="menu-btn">🤏 My Gestures</button>
      <hr style="margin: 1rem 0; border-color: rgba(99, 102, 241, 0.3);">
      <button onclick="logout()" class="menu-btn logout">🚪 Logout</button>
      <button onclick="closeUserMenu()" class="menu-btn">❌ Close</button>
    </div>
  `;

  menu.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(15, 23, 42, 0.9);
    backdrop-filter: blur(10px);
    z-index: 10000;
    display: flex;
    justify-content: center;
    align-items: center;
    opacity: 0;
    transition: opacity 0.3s ease;
  `;

  menu.querySelector('.user-menu-content').style.cssText = `
    background: rgba(17, 24, 39, 0.95);
    border: 2px solid rgba(99, 102, 241, 0.3);
    border-radius: 2rem;
    padding: 2rem;
    text-align: center;
    color: white;
    min-width: 300px;
  `;

  const menuButtons = menu.querySelectorAll('.menu-btn');
  menuButtons.forEach(btn => {
    btn.style.cssText = `
      width: 100%;
      padding: 0.75rem 1rem;
      margin: 0.5rem 0;
      background: rgba(99, 102, 241, 0.2);
      border: 1px solid rgba(99, 102, 241, 0.3);
      border-radius: 0.5rem;
      color: white;
      cursor: pointer;
      transition: all 0.3s ease;
    `;

    btn.addEventListener('mouseenter', () => {
      btn.style.background = 'rgba(99, 102, 241, 0.4)';
      btn.style.borderColor = '#6366f1';
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.background = 'rgba(99, 102, 241, 0.2)';
      btn.style.borderColor = 'rgba(99, 102, 241, 0.3)';
    });
  });

  document.body.appendChild(menu);
  document.body.style.overflow = 'hidden';

  setTimeout(() => {
    menu.style.opacity = '1';
  }, 100);
}

function closeUserMenu() {
  const menu = document.querySelector('.user-menu');
  if (menu) {
    menu.style.opacity = '0';
    setTimeout(() => {
      menu.remove();
      document.body.style.overflow = 'auto';
    }, 300);
  }
}

function logout() {
  localStorage.removeItem('userLoggedIn');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userName');
  localStorage.removeItem('authToken');

  showNotification('👋 Successfully logged out! See you soon.');

  setTimeout(() => {
    location.reload();
  }, 1500);
}

function showProfile() {
  closeUserMenu();
  showNotification('👤 Profile settings coming soon!');
}

function showSettings() {
  closeUserMenu();
  showNotification('⚙️ Settings panel coming soon!');
}

function showGestures() {
  closeUserMenu();
  showNotification('🤏 Gesture customization coming soon!');
}

// Add loading animation and authentication check
window.addEventListener('load', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.5s ease';

  setTimeout(() => {
    document.body.style.opacity = '1';
    checkUserAuthentication();
  }, 100);
});

// Form handling for login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!email || !password) {
      showNotification('❌ Please fill in all fields');
      return;
    }

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (data.success) {
        showNotification('🎉 Login successful! Redirecting...');

        // Store real auth token
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('userLoggedIn', 'true');
        localStorage.setItem('userEmail', data.user.email);
        localStorage.setItem('userName', data.user.fullName);

        setTimeout(() => {
          window.location.href = 'index.html';
        }, 2000);
      } else {
        showNotification('❌ ' + data.error);
      }
    } catch (error) {
      showNotification('❌ Login failed. Please try again.');
    }
  });
}


// Form handling for signup
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!fullName || !email || !password) {
      showNotification('❌ Please fill in all fields');
      return;
    }

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fullName, email, password })
      });

      const data = await response.json();

      if (data.success) {
        showNotification('🎉 Account created successfully! Signing you in...');

        // Store real auth token
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('userLoggedIn', 'true');
        localStorage.setItem('userEmail', data.user.email);
        localStorage.setItem('userName', data.user.fullName);

        setTimeout(() => {
          window.location.href = 'index.html';
        }, 2000);
      } else {
        showNotification('❌ ' + data.error);
      }
    } catch (error) {
      showNotification('❌ Registration failed. Please try again.');
    }
  });
}