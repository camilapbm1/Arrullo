/* ==========================================================================
   ARRULLO PWA - LÓGICA DE APLICACIÓN (JAVASCRIPT)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initModals();
  initCareTabs();
  initForum();
  initVoiceInput();
  initWebShare();
  initSpotifyQR();
  registerServiceWorker();
  initPwaInstall();
});

/* ==========================================================================
   1. NAVEGACIÓN ENTRE PANELES
   ========================================================================== */
function initNavigation() {
  const navButtons = document.querySelectorAll('.nav-btn');
  const panels = document.querySelectorAll('.content-panel');

  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetPanelId = btn.getAttribute('data-panel');
      
      // Actualizar botón activo en menú
      navButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Cambiar de panel con transición suave
      panels.forEach(panel => {
        if (panel.classList.contains('active')) {
          panel.style.opacity = '0';
          panel.style.transform = 'translateY(15px)';
          setTimeout(() => {
            panel.classList.remove('active');
            
            // Activar el nuevo panel
            const newActivePanel = document.getElementById(`panel-${targetPanelId}`);
            newActivePanel.classList.add('active');
            // Forzar reflow para animación
            void newActivePanel.offsetWidth;
            newActivePanel.style.opacity = '1';
            newActivePanel.style.transform = 'translateY(0)';
          }, 300);
        }
      });
      
      // Si la navegación es al panel de dudas, refrescar lista de preguntas
      if (targetPanelId === 'dudas') {
        renderForumQuestions();
      }
    });
  });
}

/* ==========================================================================
   2. MODALES DE DETALLES DE CULTIVO (PANEL INICIO)
   ========================================================================== */
function initModals() {
  const plantCards = document.querySelectorAll('.plant-card');
  const modals = document.querySelectorAll('.modal');
  const closeButtons = document.querySelectorAll('.modal-close, .btn-close-modal');

  // Abrir Modal correspondiente
  plantCards.forEach(card => {
    const btnExpand = card.querySelector('.btn-expand-plant');
    const triggerElements = [card.querySelector('.plant-img-container'), btnExpand];
    const plantKey = card.getAttribute('data-plant');
    const targetModal = document.getElementById(`modal-${plantKey}`);

    triggerElements.forEach(element => {
      if (element) {
        element.addEventListener('click', (e) => {
          e.stopPropagation(); // Evitar propagación extra
          if (targetModal) {
            targetModal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Evitar scroll de fondo
          }
        });
      }
    });
  });

  // Cerrar Modales
  closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      modals.forEach(modal => {
        modal.classList.remove('active');
      });
      document.body.style.overflow = '';
    });
  });

  // Cerrar al hacer clic fuera del contenido
  modals.forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });
}

/* ==========================================================================
   3. PESTAÑAS DEL PANEL DE CUIDADOS
   ========================================================================== */
function initCareTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const carePanes = document.querySelectorAll('.cuidados-pane');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const plantKey = btn.getAttribute('data-tab-plant');
      
      // Actualizar botón de pestaña activa
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Cambiar de panel de cuidados con animación de desvanecimiento
      carePanes.forEach(pane => {
        pane.classList.remove('active');
      });
      
      const targetPane = document.getElementById(`cuidados-${plantKey}`);
      if (targetPane) {
        targetPane.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   4. FORO DE PREGUNTAS (LOCALSTORAGE + CORREO MARIACAMI0910@GMAIL.COM)
   ========================================================================== */
const STORAGE_KEY = 'arrullo_forum_questions';

// Preguntas precargadas por defecto si el LocalStorage está vacío
const DEFAULT_QUESTIONS = [
  {
    id: 1,
    name: 'Carolina Gómez',
    date: '25 Jun, 2026',
    question: '¿Cada cuánto debo regar mis Hortensias si vivo en un clima templado alto como Cundinamarca?',
    answer: 'En el clima fresco de Cundinamarca, te recomendamos regar tus hortensias cada 2 a 3 días, manteniendo la tierra húmeda pero nunca encharcada. Hazlo preferiblemente temprano en la mañana para evitar hongos.'
  },
  {
    id: 2,
    name: 'Mateo Restrepo',
    date: '26 Jun, 2026',
    question: '¿Cómo puedo combatir el mildeo polvoso en mis rosales de forma casera y orgánica?',
    answer: 'Para prevenir la cenicilla (mildeo polvoso), asegura una buena ventilación podando las ramas interiores. Puedes controlarlo rociando una solución de agua con bicarbonato de sodio (1 cucharada por litro) y unas gotas de jabón potásico cada 10 días.'
  }
];

function initForum() {
  const forumForm = document.getElementById('forum-form');
  
  // Si no hay datos previos en LocalStorage, inicializar con preguntas por defecto
  if (!localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_QUESTIONS));
  }

  renderForumQuestions();

  if (forumForm) {
    forumForm.addEventListener('submit', (e) => {
      // Interceptamos el submit para guardar en LocalStorage
      const nameInput = document.getElementById('user-name');
      const emailInput = document.getElementById('user-email');
      const questionText = document.getElementById('question-text');

      if (!nameInput.value || !emailInput.value || !questionText.value) return;

      const newQuestionObj = {
        id: Date.now(),
        name: nameInput.value.trim(),
        date: formatDate(new Date()),
        question: questionText.value.trim(),
        answer: null // Queda en espera de que un experto responda
      };

      // Guardar en la base de datos local
      const currentQuestions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      currentQuestions.unshift(newQuestionObj);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentQuestions));

      // Refrescar foro
      renderForumQuestions();

      // Mostramos una notificación toast al usuario
      showToast('Pregunta publicada con éxito. Notificación enviada a mariacami0910@gmail.com');

      // Reiniciar el formulario después de un breve delay para que se envíe vía iframe
      setTimeout(() => {
        forumForm.reset();
      }, 500);
    });
  }
}

// Renderizar las preguntas en la pantalla
function renderForumQuestions() {
  const listContainer = document.getElementById('questions-list');
  if (!listContainer) return;

  const questions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  
  if (questions.length === 0) {
    listContainer.innerHTML = '<p class="text-center font-italic text-muted">Aún no hay preguntas. ¡Sé el primero en preguntar!</p>';
    return;
  }

  listContainer.innerHTML = questions.map(q => {
    const answerHtml = q.answer 
      ? `<div class="forum-answer">
           <div class="forum-answer-header"><i class="fa-solid fa-seedling"></i> Respuesta de Experto</div>
           <p>${q.answer}</p>
         </div>`
      : `<div class="forum-answer" style="border-left-color: var(--accent-rose); background: rgba(229,164,180,0.05);">
           <div class="forum-answer-header" style="color: var(--accent-rose);"><i class="fa-solid fa-hourglass-half"></i> Pendiente de respuesta</div>
           <p>Nuestros expertos en cultivo evaluarán tu inquietud y responderán pronto.</p>
         </div>`;

    return `
      <article class="forum-item">
        <div class="forum-meta">
          <span class="forum-user"><i class="fa-solid fa-user-leaf"></i> ${escapeHTML(q.name)}</span>
          <span class="forum-date">${q.date}</span>
        </div>
        <p class="forum-question">${escapeHTML(q.question)}</p>
        ${answerHtml}
      </article>
    `;
  }).join('');
}

/* ==========================================================================
   5. RESPONSIVE MOBILE FUNCTIONALITY 1: DICTADO POR VOZ (SPEECH-TO-TEXT)
   ========================================================================== */
function initVoiceInput() {
  const btnVoice = document.getElementById('btn-voice');
  const questionText = document.getElementById('question-text');
  const voiceStatus = document.getElementById('voice-status');

  if (!btnVoice || !questionText || !voiceStatus) return;

  // Comprobar compatibilidad con Web Speech API
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  
  if (!SpeechRecognition) {
    btnVoice.style.display = 'none';
    voiceStatus.textContent = 'Dictado por voz no compatible con este navegador.';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'es-CO';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  let isRecording = false;

  btnVoice.addEventListener('click', () => {
    if (isRecording) {
      recognition.stop();
    } else {
      try {
        recognition.start();
      } catch (err) {
        console.error(err);
      }
    }
  });

  recognition.onstart = () => {
    isRecording = true;
    btnVoice.classList.add('recording');
    btnVoice.querySelector('i').className = 'fa-solid fa-microphone-lines';
    voiceStatus.textContent = 'Escuchando... Habla ahora.';
    voiceStatus.classList.add('listening');
  };

  recognition.onspeechend = () => {
    recognition.stop();
  };

  recognition.onend = () => {
    isRecording = false;
    btnVoice.classList.remove('recording');
    btnVoice.querySelector('i').className = 'fa-solid fa-microphone';
    voiceStatus.textContent = 'Presiona el micrófono para volver a dictar';
    voiceStatus.classList.remove('listening');
  };

  recognition.onresult = (event) => {
    const textResult = event.results[0][0].transcript;
    
    // Insertar texto en el textarea
    const currentValue = questionText.value;
    if (currentValue) {
      questionText.value = currentValue + ' ' + textResult;
    } else {
      questionText.value = textResult;
    }
    
    // Disparar evento de input para el textarea por si es necesario
    questionText.dispatchEvent(new Event('input'));
    showToast('Voz reconocida y convertida a texto.');
  };

  recognition.onerror = (event) => {
    console.error('Error de reconocimiento de voz: ' + event.error);
    voiceStatus.textContent = 'Ocurrió un error. Vuelve a intentar.';
    isRecording = false;
    btnVoice.classList.remove('recording');
    btnVoice.querySelector('i').className = 'fa-solid fa-microphone';
    voiceStatus.classList.remove('listening');
  };
}

/* ==========================================================================
   6. RESPONSIVE MOBILE FUNCTIONALITY 2: COMPARTIR NATIVO (WEB SHARE API)
   ========================================================================== */
function initWebShare() {
  const btnShareApp = document.getElementById('btn-share-app');
  const btnSharePlaylist = document.getElementById('btn-share-playlist');

  const playlistUrl = 'https://open.spotify.com/playlist/6o4E7PoIs51VG2OfoiG9EH?si=6864b2bd36514b73&pt=108bd01a9ec757a3ba5fe351dfb43232';

  // Compartir Aplicación
  if (btnShareApp) {
    btnShareApp.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'Arrullo - Cultivo de Flora Colombiana',
            text: 'Aprende sobre el cultivo de hortensias, rosas y magnolias en Colombia con Arrullo PWA.',
            url: window.location.href
          });
          showToast('¡Gracias por compartir!');
        } catch (err) {
          console.log('Error al compartir nativamente:', err);
        }
      } else {
        // Fallback: Copiar enlace al portapapeles
        copyToClipboard(window.location.href, 'Enlace de la app copiado al portapapeles.');
      }
    });
  }

  // Compartir Playlist
  if (btnSharePlaylist) {
    btnSharePlaylist.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'Playlist Arrullo - Música para Cultivar',
            text: 'Escucha esta playlist de Spotify diseñada para inspirarte mientras cultivas flora colombiana.',
            url: playlistUrl
          });
          showToast('¡Playlist compartida!');
        } catch (err) {
          console.log('Error al compartir nativamente:', err);
        }
      } else {
        // Fallback: Copiar enlace al portapapeles
        copyToClipboard(playlistUrl, 'Enlace de Spotify copiado al portapapeles.');
      }
    });
  }
}

/* ==========================================================================
   7. CÓDIGO QR GENERADO DINÁMICAMENTE PARA LA PLAYLIST
   ========================================================================== */
function initSpotifyQR() {
  const qrImage = document.getElementById('spotify-qr');
  if (!qrImage) return;

  const playlistUrl = 'https://open.spotify.com/playlist/6o4E7PoIs51VG2OfoiG9EH?si=6864b2bd36514b73&pt=108bd01a9ec757a3ba5fe351dfb43232';
  
  // Usamos el servicio de qrserver para generar el código QR dinámicamente
  // Color del QR azul oscuro (#184b72 para seguir el tono premium y del PDF)
  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=24-75-114&bgcolor=ffffff&data=${encodeURIComponent(playlistUrl)}`;
  
  qrImage.src = qrApiUrl;
}

/* ==========================================================================
   8. PWA - INSTALACIÓN DE APLICACIÓN (PROMPT)
   ========================================================================== */
let deferredPrompt;

function initPwaInstall() {
  const installContainer = document.getElementById('pwa-install-container');
  const btnInstall = document.getElementById('btn-pwa-install');

  if (!installContainer || !btnInstall) return;

  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevenir el banner de instalación automático por defecto del navegador
    e.preventDefault();
    // Guardar el evento para dispararlo luego
    deferredPrompt = e;
    // Mostrar nuestro banner de instalación premium en el footer
    installContainer.style.display = 'flex';
  });

  btnInstall.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    
    // Mostrar prompt de instalación nativo del sistema
    deferredPrompt.prompt();
    
    // Esperar la respuesta del usuario
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`Elección del usuario sobre PWA: ${outcome}`);
    
    // Limpiar el prompt almacenado
    deferredPrompt = null;
    // Ocultar banner
    installContainer.style.display = 'none';
  });

  window.addEventListener('appinstalled', (evt) => {
    console.log('Arrullo PWA ha sido instalada exitosamente en el dispositivo.');
    installContainer.style.display = 'none';
    showToast('¡Gracias por instalar Arrullo!');
  });
}

/* ==========================================================================
   9. REGISTRO DE SERVICE WORKER PARA CAPACIDAD OFFLINE
   ========================================================================== */
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js')
        .then(reg => {
          console.log('Service Worker registrado con éxito en el ámbito: ', reg.scope);
        })
        .catch(err => {
          console.error('Error al registrar el Service Worker: ', err);
        });
    });
  }
}

/* ==========================================================================
   MÉTODOS AUXILIARES E INTERNOS
   ========================================================================== */

// Formatear fechas para los comentarios de forma estética
function formatDate(date) {
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  return `${date.getDate()} ${months[date.getMonth()]}, ${date.getFullYear()}`;
}

// Copiar al portapapeles con fallback y notificación
function copyToClipboard(text, successMessage) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(successMessage))
      .catch(err => console.error('Error al copiar al portapapeles:', err));
  } else {
    // Fallback antiguo
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed'; // Evitar scroll
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
      document.execCommand('copy');
      showToast(successMessage);
    } catch (err) {
      console.error('Fallback falló:', err);
    }
    document.body.removeChild(textarea);
  }
}

// Mostrar Toast Notification
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

// Sanitizar entradas HTML para evitar ataques XSS
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
