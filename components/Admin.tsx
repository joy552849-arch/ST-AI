import React, { useState } from 'react';
import { useGlobalState } from '../context/GlobalStateContext';
import { CURRENCY_SYMBOL } from '../config';
import { CheckCircle, XCircle, Clock, DollarSign, Users, Settings, Plus, Trash2 } from 'lucide-react';

export const AdminDashboard = () => {
  const { 
    payments, 
    users, 
    approvePayment, 
    rejectPayment, 
    appSettings, 
    updatePaymentDetails,
    addCreditPackage,
    deleteCreditPackage
  } = useGlobalState();

  const pendingPayments = payments.filter(p => p.status === 'pending');
  const historyPayments = payments.filter(p => p.status !== 'pending');

  const totalRevenue = payments
    .filter(p => p.status === 'approved')
    .reduce((sum, p) => sum + p.amount, 0);

  // Local state for forms
  const [pkgForm, setPkgForm] = useState({ name: '', credits: '', price: '' });
  const [paymentForm, setPaymentForm] = useState({ 
    methodName: appSettings.paymentDetails.methodName, 
    accountNumber: appSettings.paymentDetails.accountNumber 
  });

  const handleAddPackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgForm.name || !pkgForm.credits || !pkgForm.price) return;
    
    addCreditPackage({
      name: pkgForm.name,
      credits: parseInt(pkgForm.credits),
      price: parseInt(pkgForm.price)
    });
    setPkgForm({ name: '', credits: '', price: '' });
  };

  const handleUpdatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    updatePaymentDetails(paymentForm);
    // Optional: Show success feedback
  };

  return (
    <div className="space-y-8">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-dark-card border border-dark-border p-6 rounded-2xl shadow-lg">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-blue-500/20 rounded-lg text-blue-400">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-gray-400 font-medium">Total Users</h3>
          </div>
          <p className="text-3xl font-bold text-white ml-1">{users.length}</p>
        </div>

        <div className="bg-dark-card border border-dark-border p-6 rounded-2xl shadow-lg">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-green-500/20 rounded-lg text-green-400">
              <DollarSign className="w-6 h-6" />
            </div>
            <h3 className="text-gray-400 font-medium">Total Revenue</h3>
          </div>
          <p className="text-3xl font-bold text-white ml-1">{CURRENCY_SYMBOL}{totalRevenue}</p>
        </div>

        <div className="bg-dark-card border border-dark-border p-6 rounded-2xl shadow-lg">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-orange-500/20 rounded-lg text-orange-400">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-gray-400 font-medium">Pending Requests</h3>
          </div>
          <p className="text-3xl font-bold text-white ml-1">{pendingPayments.length}</p>
        </div>
      </div>

      {/* Settings & Packages Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         {/* Payment Configuration */}
         <div className="bg-dark-card border border-dark-border rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6">
               <Settings className="text-brand-400 w-5 h-5" />
               <h3 className="text-xl font-bold text-white">Payment Settings</h3>
            </div>
            <form onSubmit={handleUpdatePayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Payment Method Name</label>
                <input
                  type="text"
                  value={paymentForm.methodName}
                  onChange={e => setPaymentForm({...paymentForm, methodName: e.target.value})}
                  className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Account Number</label>
                <input
                  type="text"
                  value={paymentForm.accountNumber}
                  onChange={e => setPaymentForm({...paymentForm, accountNumber: e.target.value})}
                  className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-white"
                />
              </div>
              <button type="submit" className="w-full py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-medium transition-colors">
                Save Changes
              </button>
            </form>
         </div>

         {/* Package Management */}
         <div className="bg-dark-card border border-dark-border rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6">
               <DollarSign className="text-brand-400 w-5 h-5" />
               <h3 className="text-xl font-bold text-white">Credit Packages</h3>
            </div>
            
            <div className="space-y-4 mb-6">
               {appSettings.creditPackages.map(pkg => (
                 <div key={pkg.id} className="flex items-center justify-between p-3 bg-dark-bg rounded-lg border border-dark-border">
                    <div>
                      <p className="font-medium text-white">{pkg.name}</p>
                      <p className="text-xs text-gray-400">{pkg.credits} Credits • {CURRENCY_SYMBOL}{pkg.price}</p>
                    </div>
                    <button 
                      onClick={() => deleteCreditPackage(pkg.id)}
                      className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                 </div>
               ))}
            </div>

            <div className="pt-4 border-t border-dark-border">
               <h4 className="text-sm font-medium text-gray-300 mb-3">Add New Package</h4>
               <form onSubmit={handleAddPackage} className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Name"
                    required
                    className="col-span-3 px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm text-white outline-none focus:border-brand-500"
                    value={pkgForm.name}
                    onChange={e => setPkgForm({...pkgForm, name: e.target.value})}
                  />
                  <input
                    type="number"
                    placeholder="Credits"
                    required
                    className="px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm text-white outline-none focus:border-brand-500"
                    value={pkgForm.credits}
                    onChange={e => setPkgForm({...pkgForm, credits: e.target.value})}
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    required
                    className="px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm text-white outline-none focus:border-brand-500"
                    value={pkgForm.price}
                    onChange={e => setPkgForm({...pkgForm, price: e.target.value})}
                  />
                  <button type="submit" className="col-span-1 flex items-center justify-center gap-1 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium transition-colors">
                    <Plus className="w-4 h-4" /> Add
                  </button>
               </form>
            </div>
         </div>
      </div>

      {/* Payment Requests Table */}
      <div className="bg-dark-card border border-dark-border rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-dark-border">
           <h2 className="text-xl font-bold text-white">Payment Requests</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-dark-bg text-gray-400 text-sm border-b border-dark-border">
                <th className="p-4 font-medium">User</th>
                <th className="p-4 font-medium">Package</th>
                <th className="p-4 font-medium">Amount</th>
                <th className="p-4 font-medium">Transaction ID</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-dark-border">
              {payments.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">No payment records found.</td>
                </tr>
              )}
              {payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 text-white font-medium">
                    {payment.userName}
                    <span className="block text-xs text-gray-500">{new Date(payment.date).toLocaleDateString()}</span>
                  </td>
                  <td className="p-4 text-gray-300">{payment.credits} Credits</td>
                  <td className="p-4 text-brand-400 font-bold">{CURRENCY_SYMBOL}{payment.amount}</td>
                  <td className="p-4 text-gray-300 font-mono">{payment.transactionId}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      payment.status === 'approved' ? 'bg-green-500/10 text-green-400' :
                      payment.status === 'rejected' ? 'bg-red-500/10 text-red-400' :
                      'bg-yellow-500/10 text-yellow-400'
                    }`}>
                      {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {payment.status === 'pending' && (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => approvePayment(payment.id)}
                          className="p-1.5 bg-green-500/20 text-green-400 rounded hover:bg-green-500/30 transition-colors"
                          title="Approve"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => rejectPayment(payment.id)}
                          className="p-1.5 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 transition-colors"
                          title="Reject"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};