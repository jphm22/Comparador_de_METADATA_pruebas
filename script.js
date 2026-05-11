let diffs1=[], diffs2=[];
let index1=-1,index2=-1;
let varsSoloEn1=[],varsSoloEn2=[];
let modificadas=0;
let colapsado=false;

function extraerVariables(text){
const variables={};
const regex=/^\s*([A-Za-z0-9_]+)\b[\s\S]*?;/gm;
let match;
while((match=regex.exec(text))!==null){
const block=match[0];
const name=block.match(/^\s*([A-Za-z0-9_]+)/)[1];
variables[name]=block.trim();
}
return variables;
}

function comparar(){

const v1=extraerVariables(text1.value);
const v2=extraerVariables(text2.value);

varsSoloEn1=[];
varsSoloEn2=[];
modificadas=0;

const allVars=[...new Set([...Object.keys(v1),...Object.keys(v2)])].sort();

let html1="",html2="";
let i=0;

diffs1=[];diffs2=[];
index1=-1;index2=-1;

allVars.forEach(varName=>{

const b1=v1[varName];
const b2=v2[varName];

if(b1 && b2){

if(b1!==b2){

modificadas++;


const result=compararLineas(
b1,
b2,
i,
varName
);

html1+=result.html1;
html2+=result.html2;

diffs1.push(i);
diffs2.push(i);

}else{

html1+=crearBloque(b1);
html2+=crearBloque(b2);

}

}else if(b1 && !b2){

varsSoloEn1.push(varName);

html1 += crearBloque(
b1,
"missing",
"solo1",
varName
);

html2 += crearBloque(
"❌ "+varName+
" no existe en MDD ANTERIOR",
"missing",
"solo1",
varName
);

}else if(!b1 && b2){

varsSoloEn2.push(varName);

html1 += crearBloque(
"❌ "+varName+
" no existe en MDD ACTUAL",
"missing",
"solo2",
varName
);

html2 += crearBloque(
b2,
"missing",
"solo2",
varName
);

}

i++;

});

view1.innerHTML=html1;
view2.innerHTML=html2;

modCount.innerText=modificadas;
only1Count.innerText=varsSoloEn1.length;
only2Count.innerText=varsSoloEn2.length;

}


function crearBloque(text, clase="", tipo="normal", variable=""){
return `
<div class="block ${clase}"
     data-tipo="${tipo}"
     data-variable="${variable}">
${escapeHtml(text)}
</div>`;
}

function compararLineas(t1, t2, index, variable){

const l1=t1.split("\n");
const l2=t2.split("\n");
const max=Math.max(l1.length,l2.length);

let html1=`
<div class="block diff"
data-tipo="modificada"
data-variable="${variable}">
`;

let html2=`
<div class="block diff"
data-tipo="modificada"
data-variable="${variable}">
`;

for(let i=0;i<max;i++){

const line1=l1[i] ?? "";
const line2=l2[i] ?? "";

if(line1!==line2){

html1 += `
<div class="lineDiff">
${escapeHtml(line1)}
</div>`;

html2 += `
<div class="lineDiff">
${escapeHtml(line2)}
</div>`;

}else{

html1 += `<div>${escapeHtml(line1)}</div>`;
html2 += `<div>${escapeHtml(line2)}</div>`;
}
}

html1+="</div>";
html2+="</div>";

return { html1, html2 };
}

function nextDiff(panel){

if(panel===1 && diffs1.length){
index1++;
if(index1>=diffs1.length)index1=0;
view1.querySelectorAll(".diff")[index1]
?.scrollIntoView({behavior:"smooth",block:"center"});
}

if(panel===2 && diffs2.length){
index2++;
if(index2>=diffs2.length)index2=0;
view2.querySelectorAll(".diff")[index2]
?.scrollIntoView({behavior:"smooth",block:"center"});
}
}

function mostrarResumen(){

let html="";

html += "<h3 style='color:#003b8e'>Solo en MDD ACTUAL</h3>";
html += varsSoloEn1.length 
? "<ul>"+varsSoloEn1.map(v=>`<li>${v}</li>`).join("")+"</ul>"
: "<p>Ninguna</p>";

html += "<h3 style='color:#5b2d82'>Solo en MDD ANTERIOR</h3>";
html += varsSoloEn2.length 
? "<ul>"+varsSoloEn2.map(v=>`<li>${v}</li>`).join("")+"</ul>"
: "<p>Ninguna</p>";

html += `<h3 style="color:#ff7a00">Variables Modificadas: ${modificadas}</h3>`;

resumenContenido.innerHTML = html;
modal.style.display = "flex";
}

function cerrarModal(){modal.style.display="none";}

function limpiar(){
text1.value="";
text2.value="";
view1.innerHTML="";
view2.innerHTML="";
modCount.innerText="0";
only1Count.innerText="0";
only2Count.innerText="0";
}

function toggleBloques(){
colapsado=!colapsado;
document.querySelectorAll(".block").forEach(b=>{
b.style.display=colapsado?"none":"block";
});
}

let filtroActivo = "todos";

function filtrarVista(tipo){

const bloques =
document.querySelectorAll(".block");

if(filtroActivo === tipo){

bloques.forEach(b=>{
b.style.display="block";
});

filtroActivo="todos";
return;
}

bloques.forEach(b=>{

const bloqueTipo =
b.dataset.tipo;

if(bloqueTipo === tipo){
b.style.display="block";
}else{
b.style.display="none";
}

});

filtroActivo = tipo;
}

function escapeHtml(text){
return text.replace(/&/g,"&amp;")
.replace(/</g,"&lt;")
.replace(/>/g,"&gt;");
}

function copiarResumen(){

const textoPlano = generarTextoPlanoResumen();

navigator.clipboard.writeText(textoPlano)
.then(()=>{
alert("Resumen copiado al portapapeles ✅");
})
.catch(()=>{
alert("No se pudo copiar automáticamente.");
});
}

function generarTextoPlanoResumen(){

let texto = "===== RESUMEN DE VARIABLES =====\n\n";

texto += "Variables solo en Lienzo 1:\n";
texto += varsSoloEn1.length 
? varsSoloEn1.map(v=>" - "+v).join("\n")
: " Ninguna";

texto += "\n\nVariables solo en Lienzo 2:\n";
texto += varsSoloEn2.length 
? varsSoloEn2.map(v=>" - "+v).join("\n")
: " Ninguna";

texto += "\n\nVariables modificadas: " + modificadas;

return texto;
}