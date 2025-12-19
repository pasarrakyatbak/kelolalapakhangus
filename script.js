const URL_WEB_APP = "https://script.google.com/macros/s/AKfycby4z2qZ24SrJkcyGpybH29lSUC_3_z1LG-7wSmTzpaOEXrwjXf0Cl3hqkg95qAxPj1-/exec";

const modalElement = new bootstrap.Modal(document.getElementById('modalTindakan'));

document.addEventListener("DOMContentLoaded", fetchData);

async function fetchData() {
    try {
        const response = await fetch(`${URL_WEB_APP}?action=getLapakHangus`);
        const data = await response.json();
        renderData(data.hasil || []);
    } catch (err) {
        Swal.fire('Offline', 'Gagal menyambung ke server', 'error');
    }
}

function renderData(items) {
    const listBelum = document.getElementById("listBelum");
    const listSudah = document.getElementById("listSudah");
    const bBelum = document.getElementById("badgeBelum");
    const bSudah = document.getElementById("badgeSudah");

    let countB = 0, countS = 0;
    listBelum.innerHTML = "";
    listSudah.innerHTML = "";

    items.forEach(item => {
        const isSelesai = item.sudah_konfirmasi;
        const html = `
            <div class="list-group-item shadow-sm ${isSelesai ? 'item-sudah' : 'item-belum'} mb-3">
                <div class="item-grid d-flex justify-content-between align-items-center">
                    <div>
                        <div class="no-lapak fw-bold text-primary">LAPAK #${item.nomor_lapak}</div>
                        <div class="pelapak-name text-uppercase small fw-bold">${item.nama}</div>
                        <div class="small text-muted"><i class="fa fa-phone-flip me-1"></i> ${item.nomor_wa}</div>
                        ${isSelesai ? `<div class="mt-2"><span class="badge bg-success-subtle text-success border border-success-subtle">${item.status}</span></div>` : ''}
                    </div>
                    <div>
                        ${!isSelesai
                ? `<button onclick="openModal('${item.nomor_lapak}')" class="btn btn-danger btn-sm px-3 fw-bold">PROSES</button>`
                : `<button onclick="batalkanProses('${item.nomor_lapak}')" class="btn btn-outline-secondary btn-sm rounded-circle shadow-sm">
                                <i class="fa fa-rotate-left"></i>
                               </button>`
            }
                    </div>
                </div>
            </div>
        `;

        if (isSelesai) {
            listSudah.insertAdjacentHTML('beforeend', html);
            countS++;
        } else {
            listBelum.insertAdjacentHTML('beforeend', html);
            countB++;
        }
    });

    bBelum.innerText = countB;
    bSudah.innerText = countS;

    if (countB === 0) listBelum.innerHTML = '<div class="text-center p-4 text-muted small">Semua sudah diproses ✅</div>';
}

async function batalkanProses(noLapak) {
    const result = await Swal.fire({
        title: 'Batalkan Proses?',
        text: `Lapak #${noLapak} akan kembali ke daftar Belum Proses`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Ya, Batalkan'
    });

    if (result.isConfirmed) {
        Swal.fire({ title: 'Mengupdate...', didOpen: () => Swal.showLoading() });

        const formData = new FormData();
        formData.append("action", "batalkanTindakanHangus"); // Buat fungsi ini di GS
        formData.append("noLapak", noLapak);

        try {
            const resp = await fetch(URL_WEB_APP, { method: "POST", body: formData });
            const res = await resp.json();
            if (res.success) {
                Swal.fire('Berhasil', 'Data dikembalikan', 'success');
                fetchData();
            }
        } catch (err) {
            Swal.fire('Error', 'Gagal membatalkan', 'error');
        }
    }
}
// Fungsi Modal & Submit tetap sama dengan penambahan reset form
function openModal(noLapak) {
    document.getElementById('modalNoLapak').innerText = noLapak;
    document.getElementById('inputNoLapak').value = noLapak;
    document.getElementById('inputNamaBaru').value = "";
    document.getElementById('inputJualanBaru').value = "";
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