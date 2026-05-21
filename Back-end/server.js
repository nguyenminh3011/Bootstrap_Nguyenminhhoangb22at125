const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const User = require('./User');
const Supplier = require('./Supplier');

const app = express();
app.use(cors());
app.use(express.json());

const uri = "mongodb+srv://hoang:b22dcat001@cluster0.ziz50hv.mongodb.net/supplier_electronics?retryWrites=true&w=majority&appName=Cluster0";

// Kết nối Mongoose thay vì MongoDB Client thuần
mongoose.connect(uri)
    .then(() => console.log("✅ Đã kết nối Mongoose tới supplier_electronics!"))
    .catch(err => console.error("❌ Lỗi kết nối Mongoose:", err));

// 1. API ĐĂNG NHẬP
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        // Dùng Mongoose Model
        const user = await User.findOne({ email: email });
        
        if (!user) return res.status(401).json({ success: false, message: "Email không tồn tại" });

        // Gọi hàm comparePassword được định nghĩa trong User.js
        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.status(401).json({ success: false, message: "Sai mật khẩu" });

        // Trả về cả userId để Frontend lưu lại( dùng cho trường createdBy )
        res.json({ success: true, message: "Đăng nhập thành công", userId: user._id, displayName: user.displayName });
    } catch (error) {
        res.status(500).json({ success: false, message: "Lỗi Server" });
    }
});

// 2. API LẤY DANH SÁCH
app.get('/api/suppliers', async (req, res) => {
    try {
        // Lọc nhà cung cấp chưa xóa, sắp xếp mới nhất lên đầu
        const suppliers = await Supplier.find({ isDeleted: false }).sort({ createdAt: -1 });
        res.json(suppliers);
    } catch (error) {
        res.status(500).json({ success: false });
    }
});

// 3. API THÊM MỚI
app.post('/api/suppliers', async (req, res) => {
    try {
        const dataMoi = req.body;
        // Tạo instance mới từ Model Supplier
        const newSupplier = new Supplier(dataMoi);
        await newSupplier.save(); 
        
        res.json({ success: true });
    } catch (error) {
        // Bắt lỗi Validation của Mongoose trả về cho Frontend
        res.status(400).json({ success: false, message: error.message });
    }
});

// 4. API SỬA THÔNG TIN
app.put('/api/suppliers/:id', async (req, res) => {
    try {
        const idCanSua = req.params.id;
        const dataCapNhat = req.body;

        // findByIdAndUpdate với runValidators: true để bắt buộc kiểm tra dữ liệu khi sửa
        await Supplier.findByIdAndUpdate(idCanSua, dataCapNhat, { runValidators: true });
        res.json({ success: true });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// 5. API XÓA
app.delete('/api/suppliers/:id', async (req, res) => {
    try {
        const idCanXoa = req.params.id;
        const userId = req.body.userId; 

        await Supplier.findByIdAndUpdate(idCanXoa, { 
            isDeleted: true,
            updatedBy: userId 
        });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: "Lỗi khi xóa" });
    }
});

app.listen(3000, () => console.log("🚀 Mongoose Backend đang chạy tại cổng 3000"));