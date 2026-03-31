-- 插入测试数据 (使用正确的列名)

-- 部门数据
INSERT INTO department ("N", "Department") VALUES 
(1, '业务部'),
(2, '维修部'),
(3, '仓库部'),
(4, '财务部');

-- 员工数据
INSERT INTO employee ("N", "Name", "E_code", "Sex", "Tel", "Department_N") VALUES
(1, '张三', 'E001', '男', '13800138001', 1),
(2, '李四', 'E002', '男', '13800138002', 1),
(3, '王五', 'E003', '男', '13800138003', 2),
(4, '赵六', 'E004', '女', '13800138004', 3),
(5, '孙七', 'E005', '男', '13800138005', 1);

-- 客户数据
INSERT INTO customer ("N", "Customer", "Code", "Pinyin", "Area", "Man", "Tel", "Address") VALUES
(1, '张先生', 'C001', 'zhangxiansheng', '北京', '张伟', '13800138001', '北京市朝阳区'),
(2, '李女士', 'C002', 'linvshi', '北京', '李芳', '13800138002', '北京市海淀区'),
(3, '北京某某科技有限公司', 'C003', 'beijingmoumou', '北京', '王经理', '010-88888888', '北京市昌平区'),
(4, '赵先生', 'C004', 'zhaoxiansheng', '北京', '赵强', '13800138003', '北京市东城区'),
(5, '陈女士', 'C005', 'chennvshi', '北京', '陈静', '13800138004', '北京市西城区');

-- 配件数据 (使用id而不是N)
INSERT INTO partinf (id, "Part_code", "Descript", "Dw", "Quantity", "Buy_price", "Sell_price", "Pinyin") VALUES
(1, 'P001', '壳牌喜力机油 5W-30', '桶', 45, 180.00, 220.00, 'kpxlj5w30'),
(2, 'P002', '曼牌机油滤芯 W719/45', '个', 28, 35.00, 55.00, 'mpjylxw719'),
(3, 'P003', '博世刹车片前轮', '套', 8, 280.00, 380.00, 'bs scp ql'),
(4, 'P004', '米其林轮胎 205/55R16', '条', 12, 450.00, 580.00, 'mxl lt20555r16'),
(5, 'P005', 'NGK火花塞 BKR6E-11', '个', 56, 25.00, 45.00, 'ngk hgs bkr6e');

-- 供应商数据
INSERT INTO supplier ("N", "Supplier", "Code", "Pinyin", "Area", "Man", "Tel", "Address") VALUES
(1, '北京某某汽车配件有限公司', 'S001', 'beijingmoumouqipei', '北京', '刘经理', '010-66666666', '北京市大兴区'),
(2, '上海某某贸易有限公司', 'S002', 'shanghaimoumoumaoyi', '上海', '陈经理', '021-88888888', '上海市浦东新区');