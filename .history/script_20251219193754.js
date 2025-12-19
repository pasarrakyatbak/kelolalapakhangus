const URL_WEB_APP = "URL_APPS_SCRIPT_ANDA";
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
    listBelum.innerHTML = ""; listSudah.innerHTML = "";

    items.forEach(item => {
        const isSelesai = item.sudah_konfirmasi;
        const html = `
            <div class="list-group-item shadow-sm ${isSelesai ? 'item-sudah' : 'item-belum'}">
                <div class="item-grid">
                    <div>
                        <div class="no-lapak text-primary">LAPAK #${item.nomor_lapak}</div>
                        <div class="pelapak-name text-uppercase">${item.nama}</div>
                        <div class="small text-muted"><i class="fa fa-phone-flip me-1"></i> ${item.nomor_wa}</div>
                        ${isSelesai ? `<div class="mt-2"><span class="badge bg-success-subtle text-success border border-success-subtle">${item.status}</span></div>` : ''}
                    </div>
                    <div>
                        ${!isSelesai
                ? `<button onclick="openModal('${item.nomor_lapak}')" class="btn btn-danger btn-proses">PROSES</button>`
                : `<button onclick="updateStatus('${item.nomor_lapak}', false)" class="btn btn-outline-secondary btn-sm rounded-circle"><i class="fa fa-rotate-left"></i></button>`
            }
                    </div>
                </div>
            </div>
        `;

        if (isSelesai) { listSudah.innerHTML += html; countS++; }
        else { listBelum.innerHTML += html; countB++; }
    });

    bBelum.innerText = countB;
    bSudah.innerText = countS;
    if (countB === 0) listBelum.innerHTML = '<div class="text-center p-4 text-muted small">Semua sudah diproses ✅</div>';
}

// Fungsi Modal & Submit tetap sama dengan penambahan reset form
function openModal(noLapak) {
    document.getElementById('modalNoLapak').innerText = noLapak;
    document.getElementById('inputNoLapak').value = noLapak;
    document.getElementById('inputNamaBaru').value = "";
    document.getElementById('inputJualanBaru').value = "";
    modalElement.show();
}

// Fungsi lainnya (toggleInputBaru, submitProses, syncData) tetap menggunakan logika sebelumnya.