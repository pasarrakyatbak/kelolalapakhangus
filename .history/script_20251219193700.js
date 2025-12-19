const URL_WEB_APP = "https://script.google.com/macros/s/AKfycby4z2qZ24SrJkcyGpybH29lSUC_3_z1LG-7wSmTzpaOEXrwjXf0Cl3hqkg95qAxPj1-/exec";

const URL_WEB_APP = "URL_APPS_SCRIPT_ANDA"; // GANTI DENGAN URL DEPLOYMENT ANDA
const modalElement = new bootstrap.Modal(document.getElementById('modalTindakan'));

document.addEventListener("DOMContentLoaded", fetchData);

async function fetchData() {
    try {
        const response = await fetch(`${URL_WEB_APP}?action=getLapakHangus`);
        const data = await response.json();
        renderData(data.hasil || []);
    } catch (err) {
        console.error("Fetch Error:", err);
    }
}

function renderData(items) {
    const listBelum = document.getElementById("listBelum");
    const listSudah = document.getElementById("listSudah");

    listBelum.innerHTML = "";
    listSudah.innerHTML = "";

    items.forEach(item => {
        const isSelesai = item.sudah_konfirmasi;
        const html = `
            <div class="list-group-item mb-2 shadow-sm ${isSelesai ? 'item-sudah' : 'item-belum'}">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <span class="no-lapak">#${item.nomor_lapak}</span>
                        <div class="fw-bold text-dark mb-1">${item.nama}</div>
                        <div class="small text-muted"><i class="fa fa-phone me-1"></i> ${item.nomor_wa}</div>
                        ${isSelesai ? `<span class="badge bg-success mt-2 badge-status">${item.status || 'Terkonfirmasi'}</span>` : ''}
                    </div>
                    <div class="text-end">
                        ${!isSelesai 
                            ? `<button onclick="openModal('${item.nomor_lapak}')" class="btn btn-danger btn-sm btn-proses px-3">Proses</button>`
                            : `<button onclick="updateStatus('${item.nomor_lapak}', false)" class="btn btn-outline-secondary btn-sm"><i class="fa fa-undo"></i></button>`
                        }
                    </div>
                </div>
            </div>
        `;

        if (isSelesai) listSudah.innerHTML += html;
        else listBelum.innerHTML += html;
    });
}

function openModal(noLapak) {
    document.getElementById('modalNoLapak').innerText = noLapak;
    document.getElementById('inputNoLapak').value = noLapak;
    document.getElementById('selectStatus').value = "Diaktifkan Kembali";
    document.getElementById('formPelapakBaru').style.display = "none";
    modalElement.show();
}

function toggleInputBaru() {
    const status = document.getElementById('selectStatus').value;
    const form = document.getElementById('formPelapakBaru');
    form.style.display = (status === "Diganti Pelapak") ? "block" : "none";
}

async function submitProses() {
    const noLapak = document.getElementById('inputNoLapak').value;
    const tindakan = document.getElementById('selectStatus').value;
    const namaBaru = document.getElementById('inputNamaBaru').value;
    const jualanBaru = document.getElementById('inputJualanBaru').value;

    Swal.fire({ title: 'Menyimpan...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    const formData = new FormData();
    formData.append("action", "prosesTindakanHangus");
    formData.append("noLapak", noLapak);
    formData.append("tindakan", tindakan);
    formData.append("namaBaru", namaBaru);
    formData.append("jualanBaru", jualanBaru);

    try {
        const resp = await fetch(URL_WEB_APP, { method: "POST", body: formData });
        const res = await resp.json();
        
        if (res.success) {
            modalElement.hide();
            Swal.fire('Berhasil!', res.message, 'success');
            fetchData();
        }
    } catch (err) {
        Swal.fire('Error', 'Gagal memproses data.', 'error');
    }
}

async function syncData() {
    Swal.fire({ title: 'Sinkronisasi...', text: 'Mengecek data 3x Alpha', didOpen: () => Swal.showLoading() });
    
    const formData = new FormData();
    formData.append("action", "cekLapakHangusOtomatis");

    try {
        const resp = await fetch(URL_WEB_APP, { method: "POST", body: formData });
        const res = await resp.json();
        Swal.fire('Selesai', res.message, 'info');
        fetchData();
    } catch (err) {
        Swal.fire('Gagal', 'Terjadi kesalahan sistem.', 'error');
    }
}