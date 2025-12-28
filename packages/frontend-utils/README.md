# @astro-shared/frontend-utils

Shared frontend utilities and TypeScript types for Astro projects.

## Installation

```bash
pnpm add @astro-shared/frontend-utils
```

Or via git:

```json
{
  "dependencies": {
    "@astro-shared/frontend-utils": "git+https://github.com/your-org/astro-shared.git#packages/frontend-utils"
  }
}
```

## Usage

```typescript
import { API_CONSTANTS, type ContactFormData, type ApiResponse } from "@astro-shared/frontend-utils";

// Use constants
const apiUrl = API_CONSTANTS.URLS.PRODUCTION + API_CONSTANTS.ENDPOINTS.SUBMIT_FORM;

// Use types
const formData: ContactFormData = {
  name: "John Doe",
  contactMethod: "email",
  contactDetails: "john@example.com",
  message: "Hello!",
};
```

## Exports

### `API_CONSTANTS`

Object containing API URLs and endpoints:

- `URLS.DEV_API`: Development API URL
- `URLS.PRODUCTION`: Production API URL
- `ENDPOINTS.SUBMIT_FORM`: Form submission endpoint
- `ENDPOINTS.IMAGES`: Image processing endpoint

### Types

- `ContactFormData`: Interface for contact form data
- `ApiResponse`: Interface for API responses
- `ContactMethod`: Type for contact methods
- `ApiStatus`: Type for API status
