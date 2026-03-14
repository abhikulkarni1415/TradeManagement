import driveConfig from '../../electron/drive-config.json'

export const GOOGLE_CLIENT_ID = String(driveConfig.googleClientId ?? '').trim()
export const GOOGLE_DRIVE_SCOPE = String(driveConfig.googleDriveScope ?? '').trim()
	|| 'https://www.googleapis.com/auth/drive.file'
