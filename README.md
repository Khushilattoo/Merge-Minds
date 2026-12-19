# 🧠 MergeMind — AI-Powered Code Review Platform

[**Open MergeMind**](https://mergemind-d6l5.onrender.com/) · [**Try the live demo**](https://mergemind-d6l5.onrender.com/demo)

In the demo, choose a sample file and click **Run review** to see line-by-line findings and suggested fixes. The demo uses built-in rules and requires no account.

For AI feedback on your own code, [sign in](https://mergemind-d6l5.onrender.com/login) and open **Code review**. MergeMind sends submitted code to Groq and saves your review history. Keep secrets and private code out of submissions.

MergeMind is an AI-powered code review platform designed to help developers improve code quality, identify potential bugs, detect security vulnerabilities, and understand coding best practices.

It combines automated code analysis with AI-driven insights to make code reviews faster, smarter, and more accessible.

---

## 🚀 Key Features

- **AI-Powered Code Reviews:** Analyze code and receive intelligent suggestions for improvement.
- **Bug Detection:** Identify potential logical errors and common programming mistakes.
- **Security Analysis:** Highlight potentially unsafe coding practices and security vulnerabilities.
- **Performance Insights:** Detect inefficient code patterns and suggest optimizations.
- **Code Quality Scoring:** Evaluate code quality through an intuitive scoring system.
- **Severity Classification:** Categorize findings into Critical, High, Medium, and Low severity levels.
- **Developer Dashboard:** Access code review insights and project activity.
- **Review History:** Keep track of previous code reviews.
- **GitHub Integration:** Connect with GitHub-related workflows.
- **Learning Resources:** Help developers understand issues and improve their coding practices.
- **Authentication:** Secure user registration and login.

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| AI | Groq API for signed-in code reviews |
| Hosting | Render |

## Reviewing a public GitHub repository

Sign in, open [GitHub repository](https://mergemind-d6l5.onrender.com/github), paste a public repository URL such as `https://github.com/Khushilattoo/Merge-Minds`, and select **Load files**. Loading the list reads repository metadata and file paths. Selecting a file for review sends its contents to the review service.

### Server configuration

MergeMind can read public repositories without a token. For a higher request limit, set `GITHUB_TOKEN` on the **mergemind-api** service in Render and redeploy. Use a fine-grained token with read-only access to public repositories. For local development, set the variable in the ignored `server/.env` file and restart the backend. Keep the token out of Git, browser code, and all `VITE_` variables.

If GitHub limits requests, MergeMind shows how long to wait when GitHub supplies a retry interval or quota reset time. If errors persist, check the token's expiration and the backend deployment. See [GitHub's REST API rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api).
