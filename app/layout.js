import './globals.css'
import { GameProvider } from './lib/game-context'

export const metadata = {
    title: 'Math Adventure RPG',
    description: 'Learn math with an RPG adventure!',
}

export default function RootLayout({ children }) {
    return (
        <html lang="ja">
            <body>
                <GameProvider>
                    {children}
                </GameProvider>
            </body>
        </html>
    )
}
