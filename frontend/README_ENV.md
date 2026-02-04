# Environment Variables Configuration

## API Base URL

The frontend uses an environment variable to configure the API base URL. This allows you to easily switch between development and production environments.

### Configuration

Create a `.env` file in the `frontend` directory with the following:

```env
VITE_API_BASE_URL=
```

### Usage Examples

#### Development (with Vite Proxy)
For local development, you can leave the value empty or use a relative path. The Vite proxy will handle routing API requests to the backend:

```env
VITE_API_BASE_URL=
# or
VITE_API_BASE_URL=/api
```

#### Production or Different Backend
If your backend is running on a different server or port, specify the full URL:

```env
# Local backend on different port
VITE_API_BASE_URL=http://localhost:5000

# Remote backend
VITE_API_BASE_URL=https://api.yourdomain.com

# Backend with custom path
VITE_API_BASE_URL=https://api.yourdomain.com/api
```

### Important Notes

1. **Vite Environment Variables**: All environment variables in Vite must be prefixed with `VITE_` to be accessible in the frontend code.

2. **Restart Required**: After changing the `.env` file, you must restart the Vite development server for changes to take effect.

3. **Default Behavior**: If `VITE_API_BASE_URL` is not set or is empty, the application will use relative paths, which work with Vite's proxy configuration.

4. **Security**: Never commit `.env` files to version control. The `.gitignore` file already excludes them.

### How It Works

The axios configuration in `src/config/axios.js` reads the `VITE_API_BASE_URL` environment variable and uses it as the base URL for all API requests. This means:

- All API calls automatically use the configured base URL
- Authentication tokens are automatically included in requests
- Error handling is centralized (401 errors redirect to login)

### Example API Calls

With `VITE_API_BASE_URL=http://localhost:5000`:
- `api.get('/api/users')` → `http://localhost:5000/api/users`

With `VITE_API_BASE_URL=` (empty):
- `api.get('/api/users')` → `/api/users` (uses Vite proxy)
