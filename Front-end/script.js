// 1. LẤY DỮ LIỆU
async function fetchSuppliers() {
    const currentUserId = sessionStorage.getItem('userId');
    if (!currentUserId) {
        window.location.href = 'login.html';
        return;
    }
    try {
        const response = await fetch('http://localhost:3000/api/suppliers');
        const suppliers = await response.json();
        
        const tableBody = document.getElementById('supplier-data');
        tableBody.innerHTML = ''; 

        suppliers.forEach(ncc => {
            const statusLabel = ncc.status === 'active' ? 'label-success' : 'label-danger';
            const displayStatus = ncc.status === 'active' ? 'Hoạt động' : 'Tạm ngưng';
            
            // Xử lý dữ liệu nhét vào nút Sửa để tránh lỗi khi có dấu cách hoặc ký tự đặc biệt
            const street = ncc.address?.street || '';
            const district = ncc.address?.district || '';
            const city = ncc.address?.city || '';
            
            const row = `
                <tr>
                    <td>${ncc.supplierCode || 'N/A'}</td>
                    <td>${ncc.name}</td>
                    <td>${ncc.contactPerson}</td>
                    <td>${ncc.phone}</td>
                    <td><span class="label ${statusLabel}">${displayStatus}</span></td>
                    <td class="text-center">
                        <button class="btn btn-info btn-xs" onclick="moFormSua('${ncc._id}', '${ncc.supplierCode || ''}', '${ncc.name}', '${ncc.contactPerson}', '${ncc.email || ''}', '${ncc.phone}', '${ncc.taxCode || ''}', '${street}', '${district}', '${city}', '${ncc.status}')">
                            <span class="glyphicon glyphicon-edit"></span>
                        </button>
                        <button class="btn btn-danger btn-xs" onclick="xoaNhaCungCap('${ncc._id}')">
                            <span class="glyphicon glyphicon-trash"></span>
                        </button>
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
    } catch (error) {
        console.error("Lỗi lấy dữ liệu:", error);
    }
}

// 2. MỞ FORM THÊM
function moFormThem() {
    document.getElementById('supplierForm').reset(); 
    document.getElementById('suppId').value = '';  
    document.getElementById('formError').style.display = 'none';
    document.getElementById('modalTitle').innerText = 'Thêm Nhà Cung Cấp Mới';
    $('#supplierModal').modal('show');               
}

// 3. MỞ FORM SỬA
function moFormSua(id, code, name, contact, email, phone, tax, street, district, city, status) {
    document.getElementById('suppId').value = id;
    document.getElementById('suppCode').value = code;
    document.getElementById('suppTen').value = name;
    document.getElementById('suppLienHe').value = contact;
    document.getElementById('suppEmail').value = email;
    document.getElementById('suppSdt').value = phone;
    document.getElementById('suppTax').value = tax;
    document.getElementById('suppStreet').value = street;
    document.getElementById('suppDistrict').value = district;
    document.getElementById('suppCity').value = city;
    document.getElementById('suppTrangThai').value = status; 
    
    document.getElementById('formError').style.display = 'none';
    document.getElementById('modalTitle').innerText = 'Cập nhật Thông tin';
    $('#supplierModal').modal('show');
}

// 4. LƯU DỮ LIỆU
document.getElementById('supplierForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const id = document.getElementById('suppId').value;
    const currentUserId = sessionStorage.getItem('userId'); // Lấy ID người dùng từ sessionStorage
    
    // GÓI DỮ LIỆU MONGOOSE SCHEMA
    const data = {
        supplierCode: document.getElementById('suppCode').value,
        name: document.getElementById('suppTen').value,
        contactPerson: document.getElementById('suppLienHe').value,
        email: document.getElementById('suppEmail').value,
        phone: document.getElementById('suppSdt').value,
        taxCode: document.getElementById('suppTax').value,
        address: {
            street: document.getElementById('suppStreet').value,
            district: document.getElementById('suppDistrict').value,
            city: document.getElementById('suppCity').value
        },
        status: document.getElementById('suppTrangThai').value
    };

    try {
        let url = 'http://localhost:3000/api/suppliers';
        let method = 'POST';

        if (id) {
            url = `http://localhost:3000/api/suppliers/${id}`;
            method = 'PUT';
            data.updatedBy = currentUserId; // Đánh dấu người sửa
        } else {
            data.createdBy = currentUserId; // Đánh dấu người tạo
        }

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.success) {
            $('#supplierModal').modal('hide');
            fetchSuppliers(); 
        } else {
            // Mongoose báo lỗi Validation 
            const errorMsg = document.getElementById('formError');
            errorMsg.innerText = "Lỗi dữ liệu: " + result.message;
            errorMsg.style.display = 'block';
        }
    } catch (error) {
        alert("Không thể kết nối Backend!");
    }
});

// 5. XÓA DỮ LIỆU
async function xoaNhaCungCap(id) {
    if (confirm("Bạn có chắc chắn muốn xóa đối tác này?")) {
        const currentUserId = localStorage.getItem('userId');
        try {
            const response = await fetch(`http://localhost:3000/api/suppliers/${id}`, { 
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUserId })
            });
            const result = await response.json();
            if (result.success) fetchSuppliers();
        } catch (error) {
            alert("Lỗi khi xóa!");
        }
    }
}

// CÁC CHỨC NĂNG CÒN LẠI (TÌM KIẾM, ĐĂNG XUẤT)
document.getElementById('txtSearch').addEventListener('input', function(e) {
    const textCanTim = e.target.value.toLowerCase();
    const danhSachHang = document.querySelectorAll('#supplier-data tr');
    danhSachHang.forEach(hang => {
        const tenNCC = hang.cells[1].innerText.toLowerCase(); 
        if (tenNCC.includes(textCanTim)) hang.style.display = '';
        else hang.style.display = 'none';
    });
});

document.getElementById('btn-logout').addEventListener('click', function() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userId'); // Xóa cả ID
    window.location.href = 'login.html';
});

document.addEventListener('DOMContentLoaded', fetchSuppliers);
// 6. ĐĂNG XUẤT
document.getElementById('btn-logout').addEventListener('click', function() {
    sessionStorage.clear(); 
    window.location.href = 'login.html';
});