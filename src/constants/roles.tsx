export const ROLES = {
    SUPER_ADMIN: 'ROLE_SUPER_ADMIN',
    ADMIN: 'ROLE_ADMIN',
    TEACHER: 'ROLE_TEACHER',
    STUDENT: 'ROLE_STUDENT',
    DECAN: 'ROLE_DECAN',
    HEAD_OF_DEPARTMENT: 'ROLE_HEAD_OF_DEPARTMENT',
    DEAN: 'ROLE_DEAN',
    VICE_DEAN: 'ROLE_VICE_DEAN',
    ACADEMIC_AFFAIRS: 'ROLE_ACADEMIC_AFFAIRS',
    VICE_RECTOR: 'ROLE_VICE_RECTOR',
    RECTOR: 'ROLE_RECTOR',
} as const;

export const ACADEMIC_STAFF_ROLES: string[] = [
    ROLES.SUPER_ADMIN,
    ROLES.ADMIN,
    ROLES.TEACHER,
    ROLES.DECAN,
    ROLES.HEAD_OF_DEPARTMENT,
    ROLES.DEAN,
    ROLES.VICE_DEAN,
    ROLES.ACADEMIC_AFFAIRS,
    ROLES.VICE_RECTOR,
    ROLES.RECTOR,
];

export const ROLE_LABELS: Record<string, string> = {
    ROLE_SUPER_ADMIN: 'Super Administrator',
    ROLE_ADMIN: 'Administrator',
    ROLE_TEACHER: "O'qituvchi",
    ROLE_STUDENT: 'Talaba',
    ROLE_DECAN: 'Dekan',
    ROLE_HEAD_OF_DEPARTMENT: 'Kafedra mudiri',
    ROLE_DEAN: 'Fakultet dekani',
    ROLE_VICE_DEAN: "Dekan o'rinbosari",
    ROLE_ACADEMIC_AFFAIRS: "O'quv-uslubiy boshqarma",
    ROLE_VICE_RECTOR: "O'quv ishlari prorektori",
    ROLE_RECTOR: 'Rektor',
};
