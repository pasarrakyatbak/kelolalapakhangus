const URL_WEB_APP = "https://script.google.com/macros/s/AKfycby4z2qZ24SrJkcyGpybH29lSUC_3_z1LG-7wSmTzpaOEXrwjXf0Cl3hqkg95qAxPj1-/exec";

document.addEventListener("DOMContentLoaded", fetchData);

async function fetchData() {
    try {
        const response = await fetch(`${URL_WEB_APP}?action=getLapakHangus`);
        const data = await response.json();
        renderData(data.hasil || []);
    } catch (err) {
        console.error(err);
    }
}

function renderData(items) {
    const listBelum = document.getElementById("listBelum");
    const listSudah = document.getElementById("listSudah");
    const countBelum = document.getElementById("countBelum");
    const countSudah = document.getElementById("countSudah");

    listBelum.innerHTML = "";
    listSudah.innerHTML = "";

    let cBelum = 0;
    let cSudah = 0;

    if (items.length === 0) {
        listBelum.innerHTML = '<div class="p-4 text-center text-muted">Data Lapak Hangus Kosong</div>';
    }

    items.forEach(item => {
        const html = `
            <div class="list-group-item ${item.sudah_konfirmasi ? 'item-sudah' : 'item-belum'}">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <div class="no-lapak">Lapak #${item.nomor_lapak}</div>
                        <div class="pelapak-name">${item.nama}</div>
                        <div class="wa-number"><i class="fa fa-phone fa-sm"></i> ${item.nomor_wa}</div>
                    </div>
                    <div class="text-end">
                        <button onclick="updateStatus('${item.nomor_lapak}', ${!item.sudah_konfirmasi})" 
                                class="btn btn-action ${item.sudah_konfirmasi ? 'btn-outline-secondary' : 'btn-danger'}">
                            ${item.sudah_konfirmasi ? '<i class="fa fa-undo"></i> Batalkan' : 'Tandai Konfirmasi'}
                        </button>
                        <div class="mt-2">
                             <button onclick="hapusData('${item.nomor_lapak}')" class="btn btn-link btn-sm text-muted text-decoration-none">
                                <i class="fa fa-trash"></i> Hapus
                             </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        if (item.sudah_konfirmasi) {
            listSudah.innerHTML += html;
            cSudah++;
        } else {
            listBelum.innerHTML += html;
            cBelum++;
        }
    });

    countBelum.innerText = cBelum;
    countSudah.innerText = cSudah;
}

async function updateStatus(noLapak, status) {
    const formData = new FormData();
    formData.append("action", "konfirmasiHangus");
    formData.append("noLapak", noLapak);
    formData.append("status", status);

    try {
        await fetch(URL_WEB_APP, { method: "POST", body: formData });
        fetchData();
    } catch (err) {
        alert("Gagal memperbarui status.");
    }
}

async function hapusData(noLapak) {
    if (!confirm(`Hapus lapak ${noLapak} dari daftar hangus?`)) return;

    const formData = new FormData();
    formData.append("action", "hapusHangus");
    formData.append("noLapak", noLapak);

    try {
        await fetch(URL_WEB_APP, { method: "POST", body: formData });
        fetchData();
    } catch (err) {
        alert("Gagal menghapus.");
    }
}

async function syncData() {
    const btn = event.target;
    btn.disabled = true;
    btn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Mengecek...';

    const formData = new FormData();
    formData.append("action", "cekLapakHangusOtomatis");

    try {
        const response = await fetch(URL_WEB_APP, { method: "POST", body: formData });
        const res = await response.json();
        alert(res.message);
        fetchData();
    } catch (err) {
        alert("Terjadi kesalahan sistem.");
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> Cek 3x Alpha Terbaru';
    }
}