const URL = "http://localhost:3000/profesores";
const listarProfesores = document.getElementById("listaProfesores");
const inputNombreAgg= document.getElementById("nombreAgg");
const inputMateriaAgg = document.getElementById("materiaAgg");
const inputEdadAgg = document.getElementById("edadAgg");
const inputNombreEdit = document.getElementById("nombreEdit");
const inputMateriaEdit = document.getElementById("materiaEdit");
const inputEdadEdit = document.getElementById("edadEdit");
const inputIdEdit = document.getElementById("idEdit");
let profesorEditandoId = null;

async function obtenerProfesores() {
    try{
        let response = await fetch(URL);
        let profesores = await response.json();
        listarProfesores.innerHTML = "";

        profesores.forEach(profesor => {
            
            const li = document.createElement("li");
            li.innerHTML = `
              <div class="contenido">
                <strong>${profesor.nombre}</strong> — Materia: ${profesor.materia} — Edad: ${profesor.edad}
              </div>
              <div class="acciones">
                <button class="btn-edit editar" data-id="${profesor.id}">Editar</button>
                <button class="btn-danger eliminar" data-id="${profesor.id}">Eliminar</button>
              </div>
            `;
            listarProfesores.appendChild(li);
        });
    }catch(error){
        console.log("Error: ", error);
    }
}

async function eliminarProfesor(id) {
  try{
    const resp = await fetch(`${URL}/${id}`, {method: "DELETE"});
    if(!resp.ok)
      throw new Error("HTTP " + resp.status)
    await obtenerProfesores();
  }catch(error){
    console.log("Error: ", error);
  }
}

function validarFormulario(nombreForm, materiaForm, edadForm) {
  const nombre = nombreForm.trim();
  const materia = materiaForm.trim();
  const edad = edadForm.trim();

  if (!nombre || !materia || !edad) {
    return -1;
  }

  if (isNaN(edad) || edad <= 0) {
    return 0;
  }

  return 1;
}

async function agregarProfesor(e) {
  e.preventDefault();
  const resultado = document.getElementById("resultadoAgregar");
  const resultadoValidacion = validarFormulario(inputNombreAgg.value, inputMateriaAgg.value, inputEdadAgg.value);

  if(resultadoValidacion == -1){
    resultado.innerHTML = "Todos los campos son obligatorios";
  }else if(resultadoValidacion == 0){
    resultado.innerHTML = "Debe ingresar una edad válida";
  }

  const newProfesor = {
    nombre: inputNombreAgg.value,
    edad: inputEdadAgg.value,
    materia: inputMateriaAgg.value
  };
  try{
    if(resultadoValidacion == 1){
      const resp = await fetch(URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProfesor)
      });
    }
  }catch(error){
    console.log("Error: ", error)
  }finally{
    await obtenerProfesores();
    inputEdadAgg.innerHTML = "";
    inputEdadAgg.innerHTML = "";
    inputMateriaAgg.innerHTML = "";
  }
}

async function editarProfesor(e) {
  e.preventDefault();
  
  if (!profesorEditandoId) {
    console.log("No hay profesor seleccionado para editar");
    return;
  }
  
  const resultado = document.getElementById("resultadoEditar");
  const resultadoValidacion = validarFormulario(inputNombreEdit.value, inputMateriaEdit.value, inputEdadEdit.value);

  if(resultadoValidacion == -1){
    resultado.innerHTML = "Todos los campos son obligatorios";
    return;
  }else if(resultadoValidacion == 0){
    resultado.innerHTML = "Debe ingresar una edad válida";
    return;
  }

  const profesorEditado = {
    nombre: inputNombreEdit.value,
    edad: inputEdadEdit.value,
    materia: inputMateriaEdit.value
  };

  try {
    await fetch(`${URL}/${profesorEditandoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profesorEditado)
    });
    
    await obtenerProfesores();
    inputNombreEdit.value = "";
    inputMateriaEdit.value = "";
    inputEdadEdit.value = "";
    profesorEditandoId = null;
  } catch(error) {
    console.log("Error: ", error);
  }
}

obtenerProfesores();
aggProfesorForm.addEventListener("submit", agregarProfesor);

listarProfesores.addEventListener("click", async (e) => {
  const btn = e.target.closest(".btn-danger.eliminar");
  if(!btn) return;
  const id = btn.dataset.id;
  eliminarProfesor(id);
});

listarProfesores.addEventListener("click", async (e) => {
  const editBtn = e.target.closest(".btn-edit.editar");
  if (editBtn) {
    const id = editBtn.dataset.id;
    try {
      const res = await fetch(`${URL}/${id}`);
      const profesor = await res.json();
      profesorEditandoId = id;
      inputNombreEdit.value = profesor.nombre ?? "";
      inputMateriaEdit.value = profesor.materia ?? "";
      inputEdadEdit.value = profesor.edad ?? "";
    } catch(err) { 
      console.error(err); 
    }
  }
});

document.getElementById("editProfesorForm").addEventListener("submit", editarProfesor);
