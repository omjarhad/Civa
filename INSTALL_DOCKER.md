# 🐳 Docker Installation Guide for Windows

Complete step-by-step guide to install Docker Desktop on Windows.

---

## 📋 System Requirements

### Minimum Requirements:
- **OS**: Windows 10 64-bit (Pro, Enterprise, or Education) Build 19041 or higher
  - OR Windows 11 64-bit
- **RAM**: 4GB minimum (8GB recommended)
- **CPU**: 64-bit processor with Second Level Address Translation (SLAT)
- **Virtualization**: Must be enabled in BIOS
- **Disk Space**: 10GB free space

### Check Your Windows Version:
1. Press `Win + R`
2. Type `winver` and press Enter
3. Check your Windows version and build number

---

## 🚀 Installation Steps

### Step 1: Enable WSL 2 (Windows Subsystem for Linux)

**Option A: Automatic (Recommended)**

1. Open **PowerShell as Administrator**:
   - Press `Win + X`
   - Click "Windows PowerShell (Admin)" or "Terminal (Admin)"

2. Run this command:
```powershell
wsl --install
```

3. **Restart your computer** when prompted

**Option B: Manual**

If automatic doesn't work, run these commands in PowerShell (Admin):

```powershell
# Enable WSL
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart

# Enable Virtual Machine Platform
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart

# Restart your computer
Restart-Computer
```

After restart, run:
```powershell
# Set WSL 2 as default
wsl --set-default-version 2
```

### Step 2: Enable Virtualization in BIOS

**Check if virtualization is enabled:**

1. Open Task Manager (`Ctrl + Shift + Esc`)
2. Go to **Performance** tab
3. Click **CPU**
4. Look for "Virtualization: Enabled"

**If disabled, enable it in BIOS:**

1. Restart your computer
2. Press the BIOS key during startup:
   - **Dell**: F2 or F12
   - **HP**: F10 or Esc
   - **Lenovo**: F1 or F2
   - **ASUS**: F2 or Del
   - **Acer**: F2 or Del

3. Find virtualization settings (usually under):
   - Advanced → CPU Configuration
   - Security → Virtualization
   - System Configuration

4. Enable:
   - **Intel**: Intel VT-x or Intel Virtualization Technology
   - **AMD**: AMD-V or SVM Mode

5. Save and exit BIOS

### Step 3: Download Docker Desktop

1. Go to: https://www.docker.com/products/docker-desktop/

2. Click **"Download for Windows"**

3. Wait for the installer to download:
   - File: `Docker Desktop Installer.exe`
   - Size: ~500MB

### Step 4: Install Docker Desktop

1. **Run the installer**:
   - Double-click `Docker Desktop Installer.exe`
   - Click "Yes" if prompted by User Account Control

2. **Configuration**:
   - ✅ Check "Use WSL 2 instead of Hyper-V" (recommended)
   - ✅ Check "Add shortcut to desktop"
   - Click "OK"

3. **Wait for installation** (5-10 minutes)

4. **Restart your computer** when prompted

### Step 5: Start Docker Desktop

1. **Launch Docker Desktop**:
   - Double-click the Docker Desktop icon on your desktop
   - Or search for "Docker Desktop" in Start menu

2. **Accept the Service Agreement**

3. **Wait for Docker to start** (first time takes 2-3 minutes)
   - You'll see "Docker Desktop is running" in the system tray

4. **Skip the tutorial** (optional)

### Step 6: Verify Installation

1. Open **PowerShell** or **Command Prompt**

2. Run these commands:

```bash
# Check Docker version
docker --version

# Check Docker Compose version
docker-compose --version

# Test Docker installation
docker run hello-world
```

**Expected output:**
```
Docker version 24.0.x, build xxxxx
Docker Compose version v2.x.x
Hello from Docker!
This message shows that your installation appears to be working correctly.
```

---

## ✅ Post-Installation Setup

### Configure Docker Resources

1. Open Docker Desktop
2. Click the **Settings** icon (gear icon)
3. Go to **Resources**:

**Recommended settings for CIVA:**
- **CPUs**: 4 (or half of your total)
- **Memory**: 4GB minimum (8GB recommended)
- **Swap**: 1GB
- **Disk image size**: 60GB

4. Click **"Apply & Restart"**

### Enable File Sharing (if needed)

1. Go to **Settings** → **Resources** → **File Sharing**
2. Add your project directory if not already listed
3. Click **"Apply & Restart"**

---

## 🐛 Troubleshooting

### Issue 1: "WSL 2 installation is incomplete"

**Solution:**
1. Download WSL 2 kernel update: https://aka.ms/wsl2kernel
2. Install the update
3. Restart Docker Desktop

### Issue 2: "Docker Desktop failed to start"

**Solution:**
1. Open PowerShell as Admin
2. Run:
```powershell
wsl --update
wsl --shutdown
```
3. Restart Docker Desktop

### Issue 3: "Virtualization is not enabled"

**Solution:**
1. Restart computer
2. Enter BIOS (press F2, F10, or Del during startup)
3. Enable Intel VT-x or AMD-V
4. Save and exit

### Issue 4: "Docker daemon is not running"

**Solution:**
1. Open Docker Desktop
2. Wait for it to fully start (check system tray icon)
3. If still not working, restart Docker Desktop

### Issue 5: "Access denied" errors

**Solution:**
1. Run PowerShell as Administrator
2. Or add your user to the "docker-users" group:
   - Open "Computer Management"
   - Go to "Local Users and Groups" → "Groups"
   - Double-click "docker-users"
   - Add your user account
   - Log out and log back in

### Issue 6: Slow performance

**Solution:**
1. Increase Docker resources (Settings → Resources)
2. Move Docker data to SSD if on HDD
3. Disable antivirus scanning for Docker directories

---

## 🎯 Quick Test - Run a Container

Test if Docker is working properly:

```bash
# Pull and run nginx
docker run -d -p 8080:80 nginx

# Check if it's running
docker ps

# Visit in browser
# http://localhost:8080

# Stop the container
docker stop $(docker ps -q)
```

---

## 📚 Useful Docker Commands

```bash
# Check Docker status
docker info

# List running containers
docker ps

# List all containers
docker ps -a

# List images
docker images

# Remove all stopped containers
docker container prune

# Remove all unused images
docker image prune -a

# View Docker disk usage
docker system df

# Clean up everything
docker system prune -a --volumes
```

---

## 🔄 Update Docker Desktop

1. Docker Desktop will notify you of updates
2. Or manually check:
   - Open Docker Desktop
   - Click Settings → Software Updates
   - Click "Download update"
3. Restart Docker Desktop after update

---

## 🎓 Next Steps

After Docker is installed:

1. ✅ Verify installation: `docker --version`
2. ✅ Test with hello-world: `docker run hello-world`
3. ✅ Configure resources (Settings → Resources)
4. ✅ Return to CIVA project and run: `START_DOCKER.bat`

---

## 📞 Additional Resources

- **Docker Documentation**: https://docs.docker.com/
- **Docker Desktop Manual**: https://docs.docker.com/desktop/
- **WSL 2 Documentation**: https://docs.microsoft.com/en-us/windows/wsl/
- **Docker Hub**: https://hub.docker.com/

---

## ⚠️ Important Notes

1. **First run is slow**: Docker needs to download base images
2. **Antivirus**: May need to exclude Docker directories
3. **VPN**: Some VPNs interfere with Docker networking
4. **Firewall**: May need to allow Docker through Windows Firewall
5. **Updates**: Keep Docker Desktop updated for best performance

---

## ✅ Installation Checklist

- [ ] Windows 10/11 64-bit installed
- [ ] WSL 2 installed and enabled
- [ ] Virtualization enabled in BIOS
- [ ] Docker Desktop downloaded
- [ ] Docker Desktop installed
- [ ] Computer restarted
- [ ] Docker Desktop started
- [ ] `docker --version` works
- [ ] `docker run hello-world` works
- [ ] Resources configured (4GB RAM minimum)

---

## 🎉 Success!

Once you see this output, Docker is ready:

```bash
$ docker --version
Docker version 24.0.7, build afdd53b

$ docker run hello-world
Hello from Docker!
This message shows that your installation appears to be working correctly.
```

**You're now ready to build and run the CIVA platform!**

---

**Estimated Installation Time**: 20-30 minutes (including downloads and restarts)

**Need Help?** Check the troubleshooting section or Docker's official documentation.
