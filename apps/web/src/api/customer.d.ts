export interface Customer {
    id: number;
    Customer?: string;
    Code?: string;
    Pinyin?: string;
    Type?: string;
    PyIndex?: string;
    TtlName?: string;
    Area?: string;
    Man?: string;
    Tel?: string;
    Fax?: string;
    Postcode?: string;
    Address?: string;
    Bank?: string;
    Accout?: string;
    TaxNo?: string;
    Note?: string;
}
export declare const customerApi: {
    getList(params?: {
        keyword?: string;
        page?: number;
        pageSize?: number;
    }): Promise<{
        items: Customer[];
        total: number;
    }>;
    getById(id: number): Promise<Customer>;
    create(data: Partial<Customer>): Promise<Customer>;
    update(id: number, data: Partial<Customer>): Promise<Customer>;
    delete(id: number): Promise<any>;
};
export interface Supplier {
    id: number;
    Supplier?: string;
    Code?: string;
    Pinyin?: string;
    Type?: string;
    PyIndex?: string;
    TtlName?: string;
    Area?: string;
    Man?: string;
    Tel?: string;
    Fax?: string;
    Postcode?: string;
    Address?: string;
    Bank?: string;
    Accout?: string;
    TaxNo?: string;
    Note?: string;
}
export declare const supplierApi: {
    getList(params?: {
        keyword?: string;
        page?: number;
        pageSize?: number;
    }): Promise<{
        items: Supplier[];
        total: number;
    }>;
    getById(id: number): Promise<Supplier>;
    create(data: Partial<Supplier>): Promise<Supplier>;
    update(id: number, data: Partial<Supplier>): Promise<Supplier>;
    delete(id: number): Promise<any>;
};
export interface Employee {
    id: number;
    Name?: string;
    Code?: string;
    Sex?: string;
    Birthday?: string;
    IdCard?: string;
    Mobile?: string;
    Tel?: string;
    Address?: string;
    Department_N?: number;
    Position?: string;
    Date_in?: string;
    Date_out?: string;
    Status?: string;
    Bz?: string;
}
export declare const employeeApi: {
    getList(params?: {
        keyword?: string;
        page?: number;
        pageSize?: number;
    }): Promise<{
        items: Employee[];
        total: number;
    }>;
    getById(id: number): Promise<Employee>;
    create(data: Partial<Employee>): Promise<Employee>;
    update(id: number, data: Partial<Employee>): Promise<Employee>;
    delete(id: number): Promise<any>;
};
//# sourceMappingURL=customer.d.ts.map