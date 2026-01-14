# How to Push to GitHub

Follow these steps to upload your project to a new GitHub repository.

### 1. Create a Repository on GitHub
1.  Go to [GitHub.com](https://github.com/new).
2.  Name your repository (e.g., `ai-teaching-visualizer`).
3.  **Do not** check "Initialize with README", "Add .gitignore", or "Choose a license" (we already have local files).
4.  Click **Create repository**.

### 2. Initialize Git Locally
Open your terminal in the project root (`c:\Users\zeusm\Downloads\ai visualizer`) and run:
```powershell
git init
git add .
git commit -m "Initial commit: Reat-Time AI Visualizer MVP"
```
*Note: A `.gitignore` file has been created to prevent `venv`, `.env`, and `node_modules` from being uploaded.*

### 3. Connect to GitHub
Copy the "HTTPS" URL from your new GitHub repository (e.g., `https://github.com/username/repo-name.git`) and run:
```powershell
git branch -M main
git remote add origin <YOUR_GITHUB_RECT_URL>
git push -u origin main
```
*Replace `<YOUR_GITHUB_RECT_URL>` with your actual URL.*

### 4. Verify
Refresh your GitHub repository page. You should see your `backend` and `frontend` folders, but **NOT** your API keys or virtual environments.
