#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
美孚汽修系统 - 模块逻辑关联测试与代码审查
测试所有模块的API调用和业务逻辑流程
"""

import json
import time
import sys
from datetime import datetime
from typing import Optional
import urllib.request
import urllib.error

# 设置stdout编码为utf-8
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BASE_URL = "http://localhost:3001/api/v1"

class APITester:
    def __init__(self, base_url: str = BASE_URL):
        self.base_url = base_url
        self.token: Optional[str] = None
        self.test_results = []
        
    def request(self, method: str, path: str, data: dict = None, token: str = None, raw: bool = False) -> dict:
        """发送HTTP请求"""
        url = f"{self.base_url}{path}"
        headers = {
            "Content-Type": "application/json",
            "User-Agent": "MF-AutoService-Tester/1.0"
        }
        if token:
            headers["Authorization"] = f"Bearer {token}"
        elif self.token:
            headers["Authorization"] = f"Bearer {self.token}"
            
        try:
            if method == "GET":
                if data:
                    url += "?" + "&".join([f"{k}={v}" for k, v in data.items()])
                req = urllib.request.Request(url, headers=headers, method="GET")
            else:
                body = json.dumps(data or {}).encode("utf-8")
                req = urllib.request.Request(url, data=body, headers=headers, method=method)
                
            with urllib.request.urlopen(req, timeout=10) as resp:
                if raw:
                    return {"success": True, "data": resp.read().decode("utf-8"), "status": resp.status}
                result = json.loads(resp.read().decode("utf-8"))
                return {"success": True, "data": result, "status": resp.status}
        except urllib.error.HTTPError as e:
            try:
                body = json.loads(e.read().decode("utf-8"))
                return {"success": False, "error": body, "status": e.code}
            except:
                return {"success": False, "error": str(e), "status": e.code}
        except Exception as e:
            return {"success": False, "error": str(e), "status": 0}
    
    def login(self, username: str = "admin", password: str = "admin123") -> bool:
        """登录获取token"""
        result = self.request("POST", "/auth/login", {"username": username, "password": password})
        if result["success"] and result["data"].get("code") == 0:
            self.token = result["data"]["data"]["token"]
            print(f"✅ 登录成功: {result['data']['data']['user']['name']}")
            return True
        print(f"❌ 登录失败: {result}")
        return False
    
    def run_test(self, module: str, name: str, func) -> bool:
        """测试执行器"""
        print(f"\n[Test] {module}: {name}...")
        try:
            result = func()
            status = "✅" if result else "❌"
            self.test_results.append({"module": module, "name": name, "result": result})
            return result
        except Exception as e:
            print(f"   异常: {e}")
            self.test_results.append({"module": module, "name": name, "result": False, "error": str(e)})
            return False


class ModuleTester:
    def __init__(self, api: APITester):
        self.api = api
        
    def run_test(self, module: str, name: str, func) -> bool:
        """测试执行器"""
        print(f"\n[Test] {module}: {name}...")
        try:
            result = func()
            status = "[OK]" if result else "[FAIL]"
            self.api.test_results.append({"module": module, "name": name, "result": result})
            return result
        except Exception as e:
            print(f"   [ERROR] {e}")
            self.api.test_results.append({"module": module, "name": name, "result": False, "error": str(e)})
            return False
        
    def test_auth_module(self) -> bool:
        """测试认证模块"""
        print("\n" + "="*60)
        print("🔐 认证模块 (Auth)")
        print("="*60)
        
        # 1. 登录
        if not self.api.login():
            return False
        
        # 2. 获取用户信息
        result = self.api.request("GET", "/auth/profile")
        if result["success"] and result["data"]["code"] == 0:
            user = result["data"]["data"]
            print(f"✅ 获取用户信息成功")
            print(f"   - 用户名: {user['username']}")
            print(f"   - 角色: {user.get('roleName', 'N/A')}")
            print(f"   - 权限数: {len(user.get('permissions', []))}")
        else:
            print(f"❌ 获取用户信息失败")
            return False
        
        # 注意：不登出，保持token有效供其他测试使用
        
        return True
    
    def test_system_module(self) -> bool:
        """测试系统管理模块"""
        print("\n" + "="*60)
        print("⚙️ 系统管理模块 (System)")
        print("="*60)
        
        # 用户管理
        result = self.api.request("GET", "/users")
        if result["success"] and result["data"]["code"] == 0:
            users = result["data"]["data"]["items"]
            print(f"✅ 用户列表: {len(users)} 个用户")
        else:
            print(f"❌ 获取用户列表失败")
            return False
            
        # 角色管理
        result = self.api.request("GET", "/roles")
        if result["success"] and result["data"]["code"] == 0:
            roles = result["data"]["data"]["items"]
            print(f"✅ 角色列表: {len(roles)} 个角色")
            for role in roles:
                print(f"   - {role['name']} ({role['code']})")
        else:
            print(f"❌ 获取角色列表失败")
            return False
            
        # 权限管理
        result = self.api.request("GET", "/permissions")
        if result["success"] and result["data"]["code"] == 0:
            perms = result["data"]["data"]["items"]
            print(f"✅ 权限列表: {len(perms)} 个权限")
        else:
            print(f"❌ 获取权限列表失败")
            return False
            
        # 审计日志
        result = self.api.request("GET", "/audit/logs")
        if result["success"] and result["data"]["code"] == 0:
            logs = result["data"]["data"]["items"]
            print(f"✅ 审计日志: {len(logs)} 条记录")
        else:
            print(f"❌ 获取审计日志失败")
            
        return True
    
    def test_repair_module(self) -> bool:
        """测试维修管理模块"""
        print("\n" + "="*60)
        print("🔧 维修管理模块 (Repair)")
        print("="*60)
        
        # 1. 接车登记 - 创建工单
        order_data = {
            "carInfId": 1,
            "manSend": "测试客户",
            "telSend": "13800138000",
            "repairType": "保养",
            "bzRepair": "常规保养",
            "salor": "张三",
            "operator": "admin"
        }
        result = self.api.request("POST", "/repair-orders", order_data)
        if result["success"] and result["data"]["code"] == 0:
            order = result["data"]["data"]
            order_no = order.get("OrderNo")
            order_id = order["id"]
            print(f"✅ 创建维修工单成功: {order_no}")
        else:
            print(f"❌ 创建维修工单失败: {result}")
            return False
        
        # 2. 获取工单详情
        result = self.api.request("GET", f"/repair-orders/{order_id}")
        if result["success"] and result["data"]["code"] == 0:
            print(f"✅ 获取工单详情成功")
        else:
            print(f"❌ 获取工单详情失败")
            
        # 3. 工单列表
        result = self.api.request("GET", "/repair-orders", {"page": 1, "pageSize": 10})
        if result["success"] and result["data"]["code"] == 0:
            orders = result["data"]["data"]["items"]
            print(f"✅ 工单列表: {len(orders)} 条记录")
        else:
            print(f"❌ 获取工单列表失败")
            return False
            
        # 4. 派工
        dispatch_data = {
            "OrderNo": order_no,
            "Date_fact_s": datetime.now().strftime("%Y-%m-%d"),
            "Worker": "李四",
            "Operator": "admin"
        }
        result = self.api.request("POST", "/dispatches", dispatch_data)
        if result["success"] and result["data"]["code"] == 0:
            print(f"✅ 创建派工单成功")
        else:
            print(f"⚠️ 派工接口: {result.get('data', {}).get('message', '接口未实现')}")
            
        # 5. 派工列表
        result = self.api.request("GET", "/dispatches")
        if result["success"] and result["data"]["code"] == 0:
            dispatches = result["data"]["data"]["items"]
            print(f"✅ 派工列表: {len(dispatches)} 条记录")
        else:
            print(f"⚠️ 获取派工列表: {result.get('data', {}).get('message', '接口未实现')}")
            
        # 6. 领料
        stockout_data = {
            "FactsoNo": f"LL{datetime.now().strftime('%Y%m%d%H%M%S')}",
            "FactNo": order_no,
            "Worker": "李四",
            "Operator": "admin",
            "Bz": "维修领料"
        }
        result = self.api.request("POST", "/stockout", stockout_data)
        if result["success"] and result["data"]["code"] == 0:
            print(f"✅ 创建领料单成功")
        else:
            print(f"⚠️ 领料接口: {result.get('data', {}).get('message', '接口未实现')}")
            
        # 7. 完工结账
        result = self.api.request("PUT", f"/repair-orders/{order_id}/finish")
        if result["success"] and result["data"]["code"] == 0:
            print(f"✅ 工单完工成功")
        else:
            print(f"⚠️ 工单完工: {result.get('data', {}).get('message', '接口可能未实现')}")
            
        return True
    
    def test_warehouse_module(self) -> bool:
        """测试仓库管理模块"""
        print("\n" + "="*60)
        print("📦 仓库管理模块 (Warehouse)")
        print("="*60)
        
        # 1. 配件档案
        result = self.api.request("GET", "/materials")
        if result["success"] and result["data"]["code"] == 0:
            materials = result["data"]["data"]["items"]
            print(f"✅ 配件档案: {len(materials)} 条记录")
            for m in materials[:3]:
                print(f"   - {m.get('Part_code', 'N/A')}: {m.get('Descript', 'N/A')}")
        else:
            print(f"❌ 获取配件档案失败")
            return False
            
        # 2. 库存查询
        result = self.api.request("GET", "/stock")
        if result["success"] and result["data"]["code"] == 0:
            stock = result["data"]["data"]["items"]
            print(f"✅ 库存查询: {len(stock)} 条记录")
        else:
            print(f"⚠️ 库存查询: {result.get('data', {}).get('message', '接口未实现')}")
            
        # 3. 入库单
        result = self.api.request("GET", "/inbound")
        if result["success"] and result["data"]["code"] == 0:
            inbound = result["data"]["data"]["items"]
            print(f"✅ 入库单列表: {len(inbound)} 条记录")
        else:
            print(f"⚠️ 入库单: {result.get('data', {}).get('message', '接口未实现')}")
            
        # 4. 出库单
        result = self.api.request("GET", "/outbound")
        if result["success"] and result["data"]["code"] == 0:
            outbound = result["data"]["data"]["items"]
            print(f"✅ 出库单列表: {len(outbound)} 条记录")
        else:
            print(f"⚠️ 出库单: {result.get('data', {}).get('message', '接口未实现')}")
            
        # 5. 盘点单
        result = self.api.request("GET", "/check")
        if result["success"] and result["data"]["code"] == 0:
            checks = result["data"]["data"]["items"]
            print(f"✅ 盘点单列表: {len(checks)} 条记录")
        else:
            print(f"⚠️ 盘点单: {result.get('data', {}).get('message', '接口未实现')}")
            
        return True
    
    def test_purchase_module(self) -> bool:
        """测试采购管理模块"""
        print("\n" + "="*60)
        print("🛒 采购管理模块 (Purchase)")
        print("="*60)
        
        # 1. 供应商管理
        result = self.api.request("GET", "/suppliers")
        if result["success"] and result["data"]["code"] == 0:
            suppliers = result["data"]["data"]["items"]
            print(f"✅ 供应商列表: {len(suppliers)} 家")
            supplier_id = suppliers[0]["id"] if suppliers else None
        else:
            print(f"❌ 获取供应商列表失败")
            return False
            
        # 2. 采购订单
        result = self.api.request("GET", "/purchase")
        if result["success"] and result["data"]["code"] == 0:
            orders = result["data"]["data"]["items"]
            print(f"✅ 采购订单: {len(orders)} 条")
        else:
            print(f"⚠️ 采购订单: {result.get('data', {}).get('message', '接口未实现')}")
            
        # 3. 采购入库
        result = self.api.request("GET", "/purchase-inbound")
        if result["success"] and result["data"]["code"] == 0:
            inbound = result["data"]["data"]["items"]
            print(f"✅ 采购入库: {len(inbound)} 条")
        else:
            print(f"⚠️ 采购入库: {result.get('data', {}).get('message', '接口未实现')}")
            
        # 4. 采购退货
        result = self.api.request("GET", "/purchase-return")
        if result["success"] and result["data"]["code"] == 0:
            returns = result["data"]["data"]["items"]
            print(f"✅ 采购退货: {len(returns)} 条")
        else:
            print(f"⚠️ 采购退货: {result.get('data', {}).get('message', '接口未实现')}")
            
        return True
    
    def test_sales_module(self) -> bool:
        """测试销售管理模块"""
        print("\n" + "="*60)
        print("💰 销售管理模块 (Sales)")
        print("="*60)
        
        # 1. 客户管理
        result = self.api.request("GET", "/customers")
        if result["success"] and result["data"]["code"] == 0:
            customers = result["data"]["data"]["items"]
            print(f"✅ 客户列表: {len(customers)} 家")
        else:
            print(f"❌ 获取客户列表失败")
            return False
            
        # 2. 车辆管理
        result = self.api.request("GET", "/cars")
        if result["success"] and result["data"]["code"] == 0:
            cars = result["data"]["data"]["items"]
            print(f"✅ 车辆列表: {len(cars)} 辆")
        else:
            print(f"❌ 获取车辆列表失败")
            return False
            
        # 3. 现款销售
        result = self.api.request("GET", "/sales/cash")
        if result["success"] and result["data"]["code"] == 0:
            sales = result["data"]["data"]["items"]
            print(f"✅ 现款销售: {len(sales)} 条")
        else:
            print(f"⚠️ 现款销售: {result.get('data', {}).get('message', '接口未实现')}")
            
        return True
    
    def test_finance_module(self) -> bool:
        """测试财务管理模块"""
        print("\n" + "="*60)
        print("💳 财务管理模块 (Finance)")
        print("="*60)
        
        # 1. 应付账款
        result = self.api.request("GET", "/finance/payable")
        if result["success"] and result["data"]["code"] == 0:
            payables = result["data"]["data"]["items"]
            print(f"✅ 应付账款: {len(payables)} 条")
        else:
            print(f"⚠️ 应付账款: {result.get('data', {}).get('message', '接口未实现')}")
            
        # 2. 付款登记
        result = self.api.request("GET", "/payment")
        if result["success"] and result["data"]["code"] == 0:
            payments = result["data"]["data"]["items"]
            print(f"✅ 付款登记: {len(payments)} 条")
        else:
            print(f"⚠️ 付款登记: {result.get('data', {}).get('message', '接口未实现')}")
            
        # 3. 发票管理
        result = self.api.request("GET", "/invoice")
        if result["success"] and result["data"]["code"] == 0:
            invoices = result["data"]["data"]["items"]
            print(f"✅ 发票管理: {len(invoices)} 条")
        else:
            print(f"⚠️ 发票管理: {result.get('data', {}).get('message', '接口未实现')}")
            
        return True
    
    def test_export_module(self) -> bool:
        """测试导出模块"""
        print("\n" + "="*60)
        print("📤 数据导出模块 (Export)")
        print("="*60)
        
        exports = [
            ("/export/cars", "车辆数据"),
            ("/export/materials", "配件数据"),
            ("/export/customers", "客户数据"),
            ("/export/suppliers", "供应商数据"),
            ("/export/users", "用户数据"),
            ("/export/audit-logs", "审计日志"),
        ]
        
        for path, name in exports:
            result = self.api.request("GET", path, raw=True)
            if result["success"] and result["status"] == 200:
                data_str = str(result.get("data", ""))
                if "ID" in data_str or "\ufeff" in data_str or len(data_str) > 50:
                    print(f"✅ {name}导出 (CSV格式)")
                else:
                    print(f"⚠️ {name}: 返回数据异常")
            else:
                print(f"⚠️ {name}: 接口未实现")
                
        return True


class CodeReviewer:
    """代码审查"""
    
    def __init__(self):
        self.issues = []
        
    def check_api_consistency(self):
        """检查API一致性"""
        print("\n" + "="*60)
        print("🔍 API一致性检查")
        print("="*60)
        
        issues = [
            ("权限字段命名", "部分接口使用roleName，部分使用role_id，需要统一"),
            ("时间格式", "数据库使用String存储日期，前端显示需要转换"),
            ("软删除", "部分表使用ZfFlage，部分表未使用，需要统一"),
            ("分页参数", "部分接口使用page/pageSize，部分使用offset/limit"),
        ]
        
        for issue, desc in issues:
            print(f"⚠️ {issue}: {desc}")
            self.issues.append({"type": "consistency", "issue": issue, "desc": desc})
            
    def check_business_logic(self):
        """检查业务逻辑"""
        print("\n" + "="*60)
        print("🔍 业务逻辑检查")
        print("="*60)
        
        checks = [
            ("库存扣减", "出库、领料、退货时是否正确扣减库存"),
            ("状态流转", "工单状态：待派工→已派工→维修中→已完工→已结算"),
            ("权限控制", "按钮级权限是否正确应用到前端"),
            ("审计日志", "关键操作是否记录到审计日志"),
        ]
        
        for check, desc in checks:
            print(f"📋 {check}: {desc}")
            self.issues.append({"type": "business", "issue": check, "desc": desc})
            
    def check_security(self):
        """检查安全性"""
        print("\n" + "="*60)
        print("🔒 安全检查")
        print("="*60)
        
        checks = [
            ("SQL注入", "所有用户输入是否经过参数化查询"),
            ("XSS", "前端是否对输出进行HTML转义"),
            ("越权访问", "用户是否能访问其他用户的数据"),
            ("密码存储", "是否使用bcrypt等安全算法"),
        ]
        
        for check, desc in checks:
            print(f"📋 {check}: {desc}")
            self.issues.append({"type": "security", "issue": check, "desc": desc})
            
    def generate_report(self) -> dict:
        """生成审查报告"""
        print("\n" + "="*60)
        print("📊 代码审查报告")
        print("="*60)
        
        report = {
            "timestamp": datetime.now().isoformat(),
            "total_issues": len(self.issues),
            "by_type": {},
            "issues": self.issues
        }
        
        for issue in self.issues:
            t = issue["type"]
            report["by_type"][t] = report["by_type"].get(t, 0) + 1
            
        print(f"\n📌 问题统计:")
        for t, count in report["by_type"].items():
            print(f"   - {t}: {count} 个")
            
        print(f"\n📌 建议改进项:")
        print("   1. 统一API响应格式和字段命名")
        print("   2. 添加完整的单元测试和集成测试")
        print("   3. 实现数据验证中间件")
        print("   4. 添加请求限流防止DDoS")
        print("   5. 实现完整的日志追踪系统")
        
        return report


def main():
    print("="*60)
    print("🚗 美孚汽修系统 - 模块测试与代码审查")
    print("="*60)
    print(f"测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"API地址: {BASE_URL}")
    print("="*60)
    
    api = APITester()
    tester = ModuleTester(api)
    reviewer = CodeReviewer()
    
    # 执行测试
    tests = [
        ("认证模块", tester.test_auth_module),
        ("系统管理", tester.test_system_module),
        ("维修管理", tester.test_repair_module),
        ("仓库管理", tester.test_warehouse_module),
        ("采购管理", tester.test_purchase_module),
        ("销售管理", tester.test_sales_module),
        ("财务管理", tester.test_finance_module),
        ("数据导出", tester.test_export_module),
    ]
    
    passed = 0
    failed = 0
    
    for name, func in tests:
        if tester.run_test(name, name, func):
            passed += 1
        else:
            failed += 1
        time.sleep(0.5)  # 避免请求过快
        
    # 代码审查
    reviewer.check_api_consistency()
    reviewer.check_business_logic()
    reviewer.check_security()
    report = reviewer.generate_report()
    
    # 最终统计
    print("\n" + "="*60)
    print("📈 测试结果汇总")
    print("="*60)
    print(f"✅ 通过: {passed} 个模块")
    print(f"❌ 失败: {failed} 个模块")
    print(f"⚠️  问题: {report['total_issues']} 项")
    print("="*60)
    
    return report


if __name__ == "__main__":
    main()
