module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 72],
    'subject-full-stop': [2, 'never', '.'],
    'subject-case': [2, 'always', ['lower-case']],
    'scope-enum': [
      2,
      'always',
      [
        'acceso',
        'garantias',
        'puntos',
        'navegacion',
        'perfiles',
        'negocio',
        'viajes',
        'beneficios',
        'ejecucion',
        'periodos',
        'reportes',
        'demo',
        'dominio',
        'repo',
      ],
    ],
  },
};
