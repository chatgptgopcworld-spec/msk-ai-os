/**
 * AI Tutor Pakistan — PWA Install + Push Notification Script
 * Path: /pwa/pwa-install.js
 */

const VAPID_PUBLIC_KEY = 'BNrMSQlv3_2vZzMNt_ij44HH2MSof05ehe9GTCtfNNtcKZZ11vINXHzlW8pJJqD3CvJvDG2uy-VkhE-JXZVKxvg';

// ================================================
// SERVICE WORKER REGISTRATION
// ================================================
let swRegistration = null;

if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
        try {
            swRegistration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
            console.log('[PWA] Service Worker registered');

            // Listen for messages from SW (navigation requests)
            navigator.serviceWorker.addEventListener('message', (event) => {
                if (event.data?.type === 'NAVIGATE') {
                    window.location.href = event.data.url;
                }
            });

            // Auto-request push permission on any page except auth pages
            const path = window.location.pathname;
            const isAuthPage = path.includes('/auth/') || path.includes('login') || path.includes('register');
            if (!isAuthPage) {
                await initPushNotifications();
            }

        } catch (err) {
            console.error('[PWA] Service Worker failed:', err);
        }
    });
}

// ================================================
// PUSH NOTIFICATIONS
// ================================================
async function initPushNotifications() {
    if (!('PushManager' in window)) return;
    if (!swRegistration) return;

    // Send any pending subscription from before login
    const pending = localStorage.getItem('ait_pending_push');
    if (pending) {
        try {
            const r = await fetch('/api/push_subscription.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'subscribe', ...JSON.parse(pending) })
            });
            const res = await r.json();
            if (res.success) localStorage.removeItem('ait_pending_push');
        } catch(e) {}
    }

    // Check if already subscribed
    const existing = await swRegistration.pushManager.getSubscription();
    if (existing) {
        // Already subscribed — make sure server knows
        await savePushSubscription(existing);
        return;
    }

    // Check permission state
    const permission = Notification.permission;
    if (permission === 'denied') return;
    if (permission === 'granted') {
        await subscribeToPush();
        return;
    }

    // 'default' — ask after 3 seconds
    setTimeout(async () => {
        showPushBanner();
    }, 3000);
}

function showPushBanner() {
    if (document.getElementById('push-banner')) return;

    const banner = document.createElement('div');
    banner.id = 'push-banner';
    banner.innerHTML = `
        <div style="position:fixed;bottom:${document.getElementById('pwa-install-banner') ? '70px' : '0'};left:0;right:0;z-index:99998;padding:0.75rem 1rem;background:#0F172A;color:white;display:flex;align-items:center;gap:0.75rem;box-shadow:0 -4px 20px rgba(0,0,0,0.2);font-family:'Plus Jakarta Sans',sans-serif;">
            <span style="font-size:1.35rem;">🔔</span>
            <div style="flex:1;min-width:0;">
                <div style="font-weight:700;font-size:0.82rem;">Enable Notifications</div>
                <div style="font-size:0.68rem;opacity:0.7;">Get alerts for homework, tests, notices & more</div>
            </div>
            <button onclick="enablePushNotifications()" style="padding:0.45rem 0.85rem;background:linear-gradient(135deg,#3741AA,#2563EB);color:white;border:none;border-radius:8px;font-family:inherit;font-size:0.75rem;font-weight:700;cursor:pointer;white-space:nowrap;">Enable</button>
            <button onclick="dismissPushBanner()" style="background:none;border:none;color:rgba(255,255,255,0.5);font-size:1.2rem;cursor:pointer;">×</button>
        </div>
    `;
    document.body.appendChild(banner);
}

async function enablePushNotifications() {
    dismissPushBanner();
    const result = await Notification.requestPermission();
    if (result === 'granted') {
        await subscribeToPush();
        showPushToast('Notifications enabled! ✓');
    }
}

function dismissPushBanner() {
    const b = document.getElementById('push-banner');
    if (b) b.remove();
    localStorage.setItem('ait_push_dismissed', Date.now().toString());
}

async function subscribeToPush() {
    if (!swRegistration) return null;
    try {
        const subscription = await swRegistration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        });
        await savePushSubscription(subscription);
        return subscription;
    } catch (err) {
        console.error('[Push] Subscription failed:', err);
        return null;
    }
}

async function savePushSubscription(subscription) {
    try {
        const subData = subscription.toJSON();
        const response = await fetch('/api/push_subscription.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'subscribe', ...subData })
        });
        const result = await response.json();
        if (!result.success && result.error === 'Not authenticated') {
            // User not logged in yet — subscription saved in browser but not sent to server
            // Will be sent on next page load after login
            localStorage.setItem('ait_pending_push', JSON.stringify(subData));
        }
    } catch (err) {
        console.error('[Push] Save failed:', err);
    }
}

async function unsubscribePush() {
    if (!swRegistration) return;
    const subscription = await swRegistration.pushManager.getSubscription();
    if (subscription) {
        await fetch('/api/push_subscription.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'unsubscribe', endpoint: subscription.endpoint })
        });
        await subscription.unsubscribe();
    }
}

function showPushToast(msg) {
    const t = document.createElement('div');
    t.style.cssText = 'position:fixed;top:1rem;right:1rem;background:#059669;color:white;padding:0.75rem 1.1rem;border-radius:10px;font-weight:600;font-size:0.82rem;z-index:99999;box-shadow:0 4px 15px rgba(0,0,0,0.2);font-family:inherit;';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3500);
}

// ================================================
// PWA INSTALL BANNER
// ================================================
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    setTimeout(() => {
        if (!localStorage.getItem('ait_pwa_dismissed') || 
            Date.now() - parseInt(localStorage.getItem('ait_pwa_dismissed')) > 7 * 24 * 60 * 60 * 1000) {
            showInstallBanner();
        }
    }, 3000);
});

function showInstallBanner() {
    if (document.getElementById('pwa-install-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'pwa-install-banner';
    banner.innerHTML = `
        <div style="position:fixed;bottom:0;left:0;right:0;z-index:99999;padding:0.85rem 1rem;background:linear-gradient(135deg,#3741AA,#2563EB);color:white;display:flex;align-items:center;gap:0.75rem;box-shadow:0 -4px 20px rgba(0,0,0,0.2);font-family:'Plus Jakarta Sans',sans-serif;">
            <img src="/pwa/icons/icon-48x48.png" alt="" style="width:40px;height:40px;border-radius:10px;flex-shrink:0;">
            <div style="flex:1;min-width:0;">
                <div style="font-weight:700;font-size:0.88rem;">Install AI Tutor Pakistan</div>
                <div style="font-size:0.72rem;opacity:0.8;">Faster access + offline support</div>
            </div>
            <button onclick="installPWA()" style="padding:0.5rem 1rem;background:white;color:#3741AA;border:none;border-radius:8px;font-family:inherit;font-size:0.78rem;font-weight:700;cursor:pointer;white-space:nowrap;">Install</button>
            <button onclick="dismissInstall()" style="background:none;border:none;color:rgba(255,255,255,0.6);font-size:1.2rem;cursor:pointer;">×</button>
        </div>
    `;
    document.body.appendChild(banner);
}

function installPWA() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(choice => {
        deferredPrompt = null;
        dismissInstall();
    });
}

function dismissInstall() {
    const b = document.getElementById('pwa-install-banner');
    if (b) b.remove();
    localStorage.setItem('ait_pwa_dismissed', Date.now().toString());
}

window.addEventListener('appinstalled', () => { deferredPrompt = null; dismissInstall(); });

// ================================================
// UTILITY
// ================================================
function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    return Uint8Array.from([...rawData].map(c => c.charCodeAt(0)));
}