# Installing Your PWA on Mobile Devices

Because of modern security requirements, mobile browsers only allow Progressive Web Apps (PWAs) to be installed if they are served over **HTTPS** (secure connection). The only exception is `localhost` on a computer. 

Below are the three methods you can use to test and install your **Zen Dashboard** PWA on your mobile phone.

---

## Method 1: Deploy to GitHub Pages (Free & Easiest) 🌐
Since this app is built using static files (HTML, CSS, JS), you can host it for free on GitHub Pages. GitHub will automatically provide a secure HTTPS URL.

### Steps:
1. **Create a GitHub Repository**:
   * Go to [github.com](https://github.com/) and create a new repository (e.g., `zen-pwa`).
2. **Push your code to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial PWA commit"
   git remote add origin https://github.com/YOUR_USERNAME/zen-pwa.git
   git branch -M main
   git push -u origin main
   ```
3. **Enable GitHub Pages**:
   * Go to your repository **Settings** tab.
   * Click **Pages** in the left sidebar.
   * Under **Build and deployment > Source**, select **Deploy from a branch**.
   * Under **Branch**, select `main` and `/ (root)`, then click **Save**.
4. **Open and Install**:
   * Wait 1–2 minutes. GitHub will provide a link like `https://YOUR_USERNAME.github.io/zen-pwa/`.
   * Open this link on your mobile phone:
     * **Android (Chrome)**: Tap the **"Add to Home Screen"** prompt or select it from Chrome's menu.
     * **iOS (Safari)**: Tap the **Share** button (box with an up arrow) and select **"Add to Home Screen"**.

---

## Method 2: Share via Ngrok Tunnel (Live Local Testing) ⚡
If you want to test code changes live without constantly pushing to GitHub, you can tunnel your computer's local server port `8082` to a temporary secure URL.

### Steps:
1. **Download Ngrok**:
   * Download and install the free utility from [ngrok.com](https://ngrok.com/).
2. **Expose your Local Server**:
   * With your local server running on port `8082` on your computer, open a new command prompt and run:
     ```bash
     ngrok http 8082
     ```
3. **Access on Mobile**:
   * Ngrok will output a public HTTPS URL (e.g., `https://a1b2-34-56-78.ngrok-free.app`).
   * Scan the QR code or type that HTTPS link in your phone's browser.
   * Click **"Add to Home Screen"** to install it.

---

## Method 3: USB Port Forwarding (Android Only) 🔌
This trick forwards your computer's `localhost:8082` directly to your Android device via USB, bypasssing the HTTPS rule since the phone treats it as local.

### Steps:
1. **Enable USB Debugging**:
   * On your Android phone, go to **Settings > About Phone** and tap **Build Number** 7 times to enable Developer Options.
   * Go to **Settings > Developer Options** and toggle **USB Debugging** to ON.
2. **Connect Phone**:
   * Connect your phone to your computer with a USB cable.
3. **Configure Chrome Inspect**:
   * Open Chrome on your computer and navigate to: **`chrome://inspect/#devices`**
   * Check the box for **"Discover USB devices"**.
   * Click the **"Port forwarding..."** button.
   * Add a rule: Port `8082` -> IP `localhost:8082`. Check **"Enable port forwarding"** and click **Done**.
4. **Open and Install**:
   * Open Chrome on your Android phone and navigate to: **`http://localhost:8082`**
   * Chrome will treat it as local and allow you to install the PWA instantly!
