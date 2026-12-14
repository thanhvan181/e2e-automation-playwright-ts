export interface Credentials {
  username: string;
  password: string;
}

/** A single row of a data-driven test. `id` maps the row to a test case ID. */
export interface TestCaseRow {
  id: string;
  description: string;
}

export type UserAccount = TestCaseRow & Credentials;

export type NegativeLoginCase = UserAccount & {
  expectedError: string;
};

export interface UsersData {
  standardUser: UserAccount;
  acceptedUsers: UserAccount[];
  lockedOutUser: NegativeLoginCase;
  invalidCredentials: NegativeLoginCase[];
}

export interface Product {
  name: string;
  price: number;
}

export interface ProductsData {
  catalog: Product[];
  cartSelection: string[];
}

export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export type InvalidCustomerCase = TestCaseRow &
  CustomerInfo & {
    expectedError: string;
  };

export interface CheckoutData {
  taxRate: number;
  validCustomer: CustomerInfo;
  invalidCustomers: InvalidCustomerCase[];
  messages: {
    orderCompleteHeader: string;
    orderCompleteText: string;
  };
}
