import { axioslogin, axiosellider } from '../../Axios/axios';

describe('Axios Instances Unit Tests', () => {
  test('axioslogin instance configured with baseURL and json headers', () => {
    expect(axioslogin.defaults.baseURL).toBeDefined();
    expect(axioslogin.defaults.withCredentials).toBe(true);
    expect(axioslogin.defaults.headers['Content-Type']).toBe('application/json');
  });

  test('axiosellider instance configured with baseURL and json headers', () => {
    expect(axiosellider.defaults.baseURL).toBeDefined();
    expect(axiosellider.defaults.headers['Content-Type']).toBe('application/json');
  });
});
