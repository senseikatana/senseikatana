import { getAdminStatus } from '../../utils/admin'

/** Estado de la sesión y si pertenece al propietario del panel. */
export default defineEventHandler((event) => getAdminStatus(event))
