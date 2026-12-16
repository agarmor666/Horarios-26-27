window.COMPROMISOS_DATOS = {
  studentsApi: 'https://script.google.com/macros/s/AKfycbx7pLq760c25roqcVO3eTHbv0udzunWEQhrX4lEJ1RD0eqChcWbpS_5EA8Ijwd0aRM/exec',
  teachersByGroup: {
    'I 3 A':['González Sanz Nuria','Martínez Guerrero Isabel Mª','Moreno Alonso Antonia'],
    'I 3 B':['González Sanz Nuria','Guerrero Piñero Ana Celia','Montoya Morales Mª Luisa','Moreno Alonso Antonia'],
    'I 4 A':['Martínez Guerrero Isabel Mª','Palomares Padilla Pilar','Velázquez Peramos, María de la Cabeza'],
    'I 4 B':['Fernandez Marcos Donate Raquel','Guerrero Piñero Ana Celia','Velázquez Peramos, María de la Cabeza'],
    'I 5 A':['Enjuto Mena Carolina','Martínez Guerrero Isabel Mª','Velázquez Peramos, María de la Cabeza'],
    'I 5 B':['Guerrero Piñero Ana Celia','Mañas Villar, Lucía','Velázquez Peramos, María de la Cabeza'],
    '1º A':['Alconchel Vázquez Carlos','González Carrillo, Francisco','González Sanz Nuria','Jimenez Torres Mª José','Martínez Guerrero Isabel Mª','Rodríguez Montes Jesús'],
    '1º B':['Alconchel Vázquez Carlos','García Arnau Mireia','González Sanz Nuria','Martínez Guerrero Isabel Mª','Rodríguez Montes Jesús'],
    '2º A':['Alconchel Vázquez Carlos','González Carrillo, Francisco','Martínez Guerrero Isabel Mª','Rodríguez Montes Jesús','Vedia Salinas Cristina','Velázquez Peramos, María de la Cabeza'],
    '2º B':['Alconchel Vázquez Carlos','Martínez Guerrero Isabel Mª','Rodríguez Montes Jesús','Torres Molina Juan Carlos','Velázquez Peramos, María de la Cabeza'],
    '3º A':['Alconchel Vázquez Carlos','Flores Ortega Juana Pilar','González Carrillo, Francisco','Martínez Guerrero Isabel Mª','Rodríguez Montes Jesús','Tafur Porras Ángela'],
    '3º B':['Alconchel Vázquez Carlos','Jimenez Torres Mª José','Martínez Guerrero Isabel Mª','Peña Ruíz Mª Cruz','Torres Molina Juan Carlos','Yanguez López-Cano Rafael'],
    '4º A':['García Piñero Isabel Mª','González Carrillo, Francisco','Martínez Guerrero Isabel Mª','Peña Ruíz Mª Cruz','Rodríguez Montes Jesús'],
    '4º B':['Alconchel Vázquez Carlos','Martínez Guerrero Isabel Mª','Rodríguez Montes Jesús','Tafur Porras Ángela'],
    '5º A':['Alconchel Vázquez Carlos','González Carrillo, Francisco','González Sanz Nuria','Jimena Quesada Luis Mª','Martínez Guerrero Isabel Mª','Ramos Muñoz, Patricia','Vedia Salinas Cristina'],
    '5º B':['Alconchel Vázquez Carlos','Garrido Morales Antonio J.','González Sanz Nuria','Jimena Quesada Luis Mª','Martínez Guerrero Isabel Mª','Ramos Muñoz, Patricia','Vedia Salinas Cristina','Yanguez López-Cano Rafael'],
    '6º A':['Alconchel Vázquez Carlos','Flores Ortega Juana Pilar','González Carrillo, Francisco','González Sanz Nuria','Martínez Guerrero Isabel Mª','Ramos Muñoz, Patricia','Vedia Salinas Cristina','Velázquez Peramos, María de la Cabeza','Yanguez López-Cano Rafael'],
    '6º B':['Alconchel Vázquez Carlos','García Arnau Mireia','García Piñero Isabel Mª','González Sanz Nuria','Martínez Guerrero Isabel Mª','Ramos Muñoz, Patricia','Rodríguez Montes Jesús','Vedia Salinas Cristina','Yanguez López-Cano Rafael'],
    '6º C':['Alconchel Vázquez Carlos','Martínez Guerrero Isabel Mª','Ramos Muñoz, Patricia','Vedia Salinas Cristina','Velázquez Peramos, María de la Cabeza','Yanguez López-Cano Rafael']
  }
};
// Docente disponible para suscribir compromisos de cualquier grupo, sin asignarle horario.
Object.values(window.COMPROMISOS_DATOS.teachersByGroup).forEach(list => {
  if (!list.includes('Fernández Soler, Carmen')) list.push('Fernández Soler, Carmen');
  list.sort((a,b)=>a.localeCompare(b,'es'));
});
