export type Credentials = {
    login: string
    password: string
}

export function getValidUserFromEnv(): Credentials {
    const login = process.env.GWO_LOGIN
    const password = process.env.GWO_PASSWORD

    if (!login || !password) {
        throw new Error('Brak GWO_LOGIN / GWO_PASSWORD w zmiennych środowiskowych!')
    }

    return { login, password }
}

export function generateInvalidCredentials(): Credentials[] {
    return [
        {
            login: `user_${Math.random().toString(36).substring(2, 8)}`,
            password: Math.random().toString(36).substring(2, 12),
        },
        {
            login: process.env.GWO_LOGIN ?? 'fake@gwo.pl',
            password: `wrong_${Math.random().toString(36).substring(2, 8)}`,
        },
        {
            login: '',
            password: Math.random().toString(36).substring(2, 12),
        },
    ]
}
