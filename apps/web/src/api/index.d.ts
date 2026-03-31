export interface LoginParams {
    username: string;
    password: string;
}
export interface LoginResult {
    token: string;
    user: UserInfo;
}
export interface UserInfo {
    id: number;
    username: string;
    name: string;
    phone?: string;
    email?: string;
    department?: string;
    roles: string[];
    permissions: string[];
}
export declare const authApi: {
    login(params: LoginParams): Promise<LoginResult>;
    logout(): Promise<void>;
    getProfile(): Promise<UserInfo>;
    refreshToken(): Promise<{
        token: string;
    }>;
};
export interface CarInfo {
    N: number;
    CarNo: string;
    model?: string;
    color?: string;
    noCj?: string;
    noFdj?: string;
    carman?: string;
    telCarman?: string;
    man?: string;
    tel?: string;
}
export declare const carApi: {
    getList(params?: {
        keyword?: string;
        page?: number;
        pageSize?: number;
    }): Promise<{
        items: CarInfo[];
        total: number;
    }>;
    getById(id: number): Promise<CarInfo>;
    create(data: Partial<CarInfo>): Promise<CarInfo>;
    update(id: number, data: Partial<CarInfo>): Promise<CarInfo>;
    delete(id: number): Promise<any>;
    searchByPlate(plate: string): Promise<CarInfo[]>;
};
export interface RepairOrder {
    N: number;
    OrderNo: string;
    OrderDate?: string;
    CarInfN?: number;
    carInfo?: CarInfo;
    ManSend?: string;
    TelSend?: string;
    QuantityOil?: number;
    QuantityRun?: number;
    CarrepairType?: string;
    DateIn?: string;
    TimeIn?: string;
    DatePre?: string;
    TimePre?: string;
    BzRepair?: string;
    Salor?: string;
    Operator?: string;
    FlagePass?: number;
    FlageFinish?: number;
    Status?: string;
}
export interface RepairOrderContent {
    N: number;
    OrderNo?: string;
    CargoInfN?: number;
    CargoName?: string;
    PriceSell?: number;
    Zk?: number;
    Quantity?: number;
}
export declare const repairOrderApi: {
    getList(params?: {
        keyword?: string;
        status?: string;
        startDate?: string;
        endDate?: string;
        page?: number;
        pageSize?: number;
    }): Promise<{
        items: RepairOrder[];
        total: number;
    }>;
    getById(id: number): Promise<RepairOrder>;
    create(data: Partial<RepairOrder>): Promise<RepairOrder>;
    update(id: number, data: Partial<RepairOrder>): Promise<RepairOrder>;
    delete(id: number): Promise<any>;
    getItems(orderId: number): Promise<RepairOrderContent[]>;
    addItem(orderId: number, data: Partial<RepairOrderContent>): Promise<RepairOrderContent>;
    removeItem(orderId: number, itemId: number): Promise<any>;
};
export interface Material {
    N: number;
    PartCode?: string;
    Descript?: string;
    Model?: string;
    Stand?: string;
    Dw?: string;
    PriceSell?: number;
    PriceBuy?: number;
    Quantity?: number;
}
export declare const materialApi: {
    getList(params?: {
        keyword?: string;
        typeId?: number;
        page?: number;
        pageSize?: number;
    }): Promise<{
        items: Material[];
        total: number;
    }>;
    getById(id: number): Promise<Material>;
    create(data: Partial<Material>): Promise<Material>;
    update(id: number, data: Partial<Material>): Promise<Material>;
    delete(id: number): Promise<any>;
};
//# sourceMappingURL=index.d.ts.map