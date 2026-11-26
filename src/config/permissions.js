const ROLES = {
    USER: 'USER',
    MODERATOR: 'MODERATOR',
    ADMIN: 'ADMIN'
}

const PERMISSIONS = {
    // Посты
    'read:posts': [ROLES.USER, ROLES.MODERATOR, ROLES.ADMIN],
    'create:posts': [ROLES.USER, ROLES.MODERATOR, ROLES.ADMIN],
    'update:own:posts': [ROLES.USER, ROLES.MODERATOR, ROLES.ADMIN],
    'update:any:posts': [ROLES.MODERATOR, ROLES.ADMIN],
    'delete:own:posts': [ROLES.USER, ROLES.MODERATOR, ROLES.ADMIN],
    'delete:any:posts': [ROLES.MODERATOR, ROLES.ADMIN],
    'publish:posts': [ROLES.MODERATOR, ROLES.ADMIN],

    // Пользователи
    'read:users': [ROLES.MODERATOR, ROLES.ADMIN],
    'update:own:profile': [ROLES.USER, ROLES.MODERATOR, ROLES.ADMIN],
    'update:any:user': [ROLES.ADMIN],
    'delete:any:user': [ROLES.ADMIN],
    'assign:roles': [ROLES.ADMIN],

    // Комментарии
    'create:comments': [ROLES.USER, ROLES.MODERATOR, ROLES.ADMIN],
    'delete:own:comments': [ROLES.USER, ROLES.MODERATOR, ROLES.ADMIN],
    'delete:any:comments': [ROLES.MODERATOR, ROLES.ADMIN],
}

function hasPermission(role, permission) {
    const allowedRoles = PERMISSIONS[permission]
    if (!allowedRoles) return false
    return allowedRoles.includes(role)
}

function getRolePermissions(role) {
    return Object.entries(PERMISSIONS)
        .filter(([, roles]) => roles.includes(role))
        .map(([permission]) => permission)
}

module.exports = { ROLES, PERMISSIONS, hasPermission, getRolePermissions }