import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import { convertVniToUnicode } from '@/utils/format';

// Register Vietnamese font
Font.register({
  family: 'Roboto',
  fonts: [
    {
      src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-regular-webfont.ttf',
      fontWeight: 'normal',
    },
    {
      src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-bold-webfont.ttf',
      fontWeight: 'bold',
    },
  ],
});

// Styles for PDF - SINGLE COLUMN layout - 50% width centered - COMPACT for 1 page
const styles = StyleSheet.create({
  page: {
    padding: 10,
    paddingBottom: 10,
    fontFamily: 'Roboto',
    fontSize: 7,
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  container: {
    width: '50%',
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 2,
    color: '#0f005f',
  },
  subtitle: {
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 6,
    color: '#4f46e5',
  },
  sectionTitle: {
    fontSize: 8,
    fontWeight: 'bold',
    marginTop: 3,
    marginBottom: 2,
    padding: 3,
    backgroundColor: '#e8e8f0',
    color: '#0f005f',
  },
  table: {
    width: '100%',
    marginBottom: 2,
    borderWidth: 0.5,
    borderColor: '#0f005f',
    borderStyle: 'solid',
  },
  row: {
    display: 'flex',
    flexDirection: 'row',
    borderBottomWidth: 0.3,
    borderBottomColor: '#0f005f',
    borderBottomStyle: 'solid',
    minHeight: 11,
    alignItems: 'center',
  },
  headerRow: {
    backgroundColor: '#e8e8f0',
  },
  cell: {
    paddingVertical: 0.8,
    paddingHorizontal: 2,
  },
  cellBorder: {
    borderRightWidth: 0.3,
    borderRightColor: '#0f005f',
    borderRightStyle: 'solid',
  },
  highlightGreen: {
    backgroundColor: '#d4edda',
  },
  highlightRed: {
    backgroundColor: '#f8d7da',
  },
  greenText: {
    color: '#155724',
    fontWeight: 'bold',
  },
  redText: {
    color: '#721c24',
    fontWeight: 'bold',
  },
  primaryText: {
    color: '#0f005f',
    fontWeight: 'bold',
  },
  infoBox: {
    marginTop: 3,
    padding: 3,
    backgroundColor: '#f8f9fa',
    borderWidth: 0.5,
    borderColor: '#0f005f',
    borderStyle: 'solid',
    display: 'flex',
    flexDirection: 'row',
  },
  infoItem: {
    width: '33.33%',
  },
  infoLabel: {
    fontWeight: 'bold',
    fontSize: 6,
  },
  infoValue: {
    fontSize: 6,
  },
  footer: {
    marginTop: 2,
    color: '#dc2626',
    fontWeight: 'bold',
    fontSize: 6,
    textAlign: 'center',
  },
});

// Format number
const fmt = (num: number | null | undefined): string => {
  if (num === null || num === undefined || isNaN(num)) return '0';
  return num.toLocaleString('vi-VN');
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface SalaryData { [key: string]: any; }
interface SalaryPdfProps { data: SalaryData[]; }

// 2-cell row
const R2 = ({ t, v, hl }: { t: string; v: string; hl?: 'g' | 'r' | 'p' }) => (
  <View style={[styles.row, hl === 'g' ? styles.highlightGreen : hl === 'r' ? styles.highlightRed : {}]}>
    <View style={[styles.cell, styles.cellBorder, { width: '75%' }]}>
      <Text>{t}</Text>
    </View>
    <View style={[styles.cell, { width: '25%', textAlign: 'right' }]}>
      <Text style={hl === 'g' ? styles.greenText : hl === 'r' ? styles.redText : hl === 'p' ? styles.primaryText : {}}>
        {v}
      </Text>
    </View>
  </View>
);

// 3-cell row
const R3 = ({ t, m, v }: { t: string; m: string | number; v: string | number }) => (
  <View style={styles.row}>
    <View style={[styles.cell, styles.cellBorder, { width: '45%' }]}>
      <Text>{t}</Text>
    </View>
    <View style={[styles.cell, styles.cellBorder, { width: '30%', textAlign: 'center' }]}>
      <Text>{String(m)}</Text>
    </View>
    <View style={[styles.cell, { width: '25%', textAlign: 'right' }]}>
      <Text>{String(v)}</Text>
    </View>
  </View>
);

// 4-cell row for PHÉP - TĂNG CA
const R4 = ({ t, v1, v2, v3 }: { t: string; v1: string | number; v2: string | number; v3: string }) => (
  <View style={styles.row}>
    <View style={[styles.cell, styles.cellBorder, { width: '40%' }]}>
      <Text>{t}</Text>
    </View>
    <View style={[styles.cell, styles.cellBorder, { width: '20%', textAlign: 'center' }]}>
      <Text>{String(v1)}</Text>
    </View>
    <View style={[styles.cell, styles.cellBorder, { width: '20%', textAlign: 'center' }]}>
      <Text>{String(v2)}</Text>
    </View>
    <View style={[styles.cell, styles.cellBorder, { width: '20%', textAlign: 'center' }]}>
      <Text>{v3}</Text>
    </View>
  </View>
);

// Header row for PHÉP TĂNG CA
const Header4 = () => (
  <View style={[styles.row, styles.headerRow]}>
    <View style={[styles.cell, styles.cellBorder, { width: '40%' }]}>
      <Text style={{ fontWeight: 'bold' }}>DIỄN GIẢI</Text>
    </View>
    <View style={[styles.cell, styles.cellBorder, { width: '20%', textAlign: 'center' }]}>
      <Text style={{ fontWeight: 'bold' }}>TĂNG CA ĐÊM</Text>
    </View>
    <View style={[styles.cell, styles.cellBorder, { width: '20%', textAlign: 'center' }]}>
      <Text style={{ fontWeight: 'bold' }}>TRONG THÁNG</Text>
    </View>
    <View style={[styles.cell, styles.cellBorder, { width: '20%', textAlign: 'center' }]}>
      <Text style={{ fontWeight: 'bold' }}>TRONG NĂM</Text>
    </View>
  </View>
);


// Get user info from localStorage
const getUserInfo = (): { EMP_NAME?: string; EMP_NAME_ENG?: string; USERID?: string; JOB_POSITION?: string } | null => {
  if (typeof window === 'undefined') return null;
  try {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      let parsed = JSON.parse(userStr);
      if (typeof parsed === 'string') {
        parsed = JSON.parse(parsed);
      }
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed[0];
      }
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (error) {
    console.error('Error parsing user data from localStorage:', error);
  }
  return null;
};

// Employee Info Header Component
const EmployeeInfoHeader = () => {
  const userInfo = getUserInfo();
  return (
    <View style={[styles.row, { backgroundColor: '#f9fafb', minHeight: 24 }]}>
      <View style={[styles.cell, { width: '100%', padding: 2 }]}>
        <Text style={{ fontSize: 6, marginBottom: 1 }}>
          <Text style={{ fontWeight: 'bold' }}>Tên:   </Text>
          <Text>{convertVniToUnicode(userInfo?.EMP_NAME || '') || userInfo?.EMP_NAME_ENG || ''}</Text>
        </Text>
        <Text style={{ fontSize: 6, marginBottom: 1 }}>
          <Text style={{ fontWeight: 'bold' }}>Số thẻ:   </Text>
          <Text>{userInfo?.USERID || ''}</Text>
        </Text>
        <Text style={{ fontSize: 6 }}>
          <Text style={{ fontWeight: 'bold' }}>Chức vụ:   </Text>
          <Text>{userInfo?.JOB_POSITION || ''}</Text>
        </Text>
      </View>
    </View>
  );
};

// Table Header Row for 3-column tables
const TableHeader3 = () => (
  <View style={[styles.row, styles.headerRow]}>
    <View style={[styles.cell, styles.cellBorder, { width: '55%' }]}>
      <Text style={{ fontWeight: 'bold' }}>DIỄN GIẢI</Text>
    </View>
    <View style={[styles.cell, styles.cellBorder, { width: '20%', textAlign: 'center' }]}>
      <Text style={{ fontWeight: 'bold' }}>SỐ GIỜ</Text>
    </View>
    <View style={[styles.cell, { width: '25%', textAlign: 'right' }]}>
      <Text style={{ fontWeight: 'bold' }}>THÀNH TIỀN</Text>
    </View>
  </View>
);

// VJ1 Salary PDF - SINGLE COLUMN Layout
export const Vj1SalaryPdf: React.FC<SalaryPdfProps> = ({ data }) => {
  const r = data[0] || {};
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.container}>
        <Text style={styles.title}>PHIẾU LƯƠNG</Text>
        <Text style={styles.subtitle}>
          Phiếu lương kỳ {r.PERIOD_DIV === '001' ? '1' : '2'}  -  Tháng: {r.PAY_TEXT || ''}
        </Text>
        
        {/* MỨC LƯƠNG PHỤ CẤP */}
        
        <View style={styles.table}>
          {/* Employee Info */}
          <EmployeeInfoHeader />
          {/* Table Header */}
          <TableHeader3 />
          <Text style={styles.sectionTitle}>MỨC LƯƠNG PHỤ CẤP: (**:Mức lương & Phụ cấp tính lương & Đóng BH)</Text>
          <R2 t="1. Lương cơ bản" v={fmt(r.BASIC_SAL)} />
          <R3 t="2. Lương nhóm công việc" m={`Nhóm ${fmt(r.JOB_SAL_DIV)==='0'?'':fmt(r.JOB_SAL_DIV)}`} v={fmt(r.JOB_SAL)}/>          
          <R2 t="3. Tổng lương cơ bản" v={fmt((r.BASIC_SAL||0)+(r.JOB_SAL||0))} />
          <R3 t="4. Thưởng chuyên cần" m={`Mức ${r.LEV_FULL||''}`} v={fmt(r.FULLWORK_ALLOW)} />
          <R3 t="5. Tiền trách nhiệm" m={fmt(r.POS_VAL)} v={fmt(r.POSITION_ALLOW)} />
          <R3 t="6. P/C ngoại ngữ" m={fmt(r.LANGUAGE_VAL)} v={fmt(r.LANGUAGE_ALLOW)} />
          <R3 t="7. P/C thâm niên" m={fmt(r.SENIORITY_VAL)} v={fmt(r.SENIORITY_ALLOW)} />
          <R3 t="8. P/C học vị/Performance" m={fmt(r.DIPLOMA_VAL)} v={fmt(r.DIPLOMA_ALLOW)} />
          <R3 t="9. P/C MA/Nos/Sensei/..." m={fmt(r.OTHER_DIV)} v={fmt(r.SUPLEMENTED_ALLOW)} />
          <R2 t="10. P/C BH (Hưu trí)" v={fmt(r.BH_HUUTRI)} />
          <R2 t="11. P/C con nhỏ" v={fmt(r.CHILD_ALLOW)} />
          <R2 t="12. Tiền điện thoại" v={fmt(r.HANDPHONE_ALLOW)} />
          <R2 t="13. BH tai nạn & NT" v={fmt(r.ACCIDENT_INS)} />
          <R2 t="14. Hỗ trợ đi lại, nhà ở" v={fmt(r.LIVE_ALLOW)} />
          <R2 t="15. P/C PCCC" v={fmt(r.PCCC_ALLOW)} />
          <R3 t="16. Hỗ trợ hành kinh" m={fmt(r.MENSTRUCT_HOUR)} v={fmt(r.MENSTRUCT_AMT)} />
          <R2 t="17. Hỗ trợ NLD kết hôn" v={fmt(r.WEDDING_GIFT)} />
        </View>

        {/* NHẬN */}
        <Text style={styles.sectionTitle}>NHẬN</Text>
        <View style={styles.table}>
          <R2 t="1. Tiền lương tháng" v={fmt(r.TOT_BASIC_SAL)} />
          <R3 t="2. Lương vắng mặt không lương" m={fmt(r.TOT_ABSENT)} v={fmt(r.TOT_ABSENT_SAL)} />
          <R3 t="3. Lương làm việc thực tế" m={fmt(r.TOT_DAY)} v={fmt(r.BASIC_PAY)} />
          <R3 t="4. Số giờ ra ngoài" m={fmt(r.DEDUC_TIME)} v="" />
          <R3 t="5. Phụ cấp ca B (15%)" m={fmt(r.B_OT)} v={fmt(r.B_SHIFT_ALLOW)} />
          <R3 t="6. Ca đêm (50%)" m={fmt(r.NGT_OT)} v={fmt(r.NIGHT_ALLOW)} />
          <R3 t="7. Phép năm/nghỉ hưởng lương" m={fmt(r.PAID_LEAVE)} v={fmt(r.LEAVE_ALLOW)} />
          <R3 t="8. Chủ nhật" m={fmt(r.SUNDAY)} v={fmt(r.SUNDAY_ALLOW)} />
          <R3 t="9. Lễ" m={String(r.HOLIDAY||'')} v={fmt(r.HOLIDAY_ALLOW)} />
          <R3 t="10. Nghỉ lễ" m={fmt(r.HOLIDAY_LEAVE)} v={fmt(r.HOLI_LEAVE_ALLOW)} />
          <R3 t="11. Hỗ trợ nghỉ thỏa thuận" m={fmt(r.LEAVE_HOURS)} v={fmt(r.STOPPAGE_LEAVE)} />
          <R2 t="12. P/C Ngoài giờ" v={fmt(r.OVERTIME_ALLOW)} />
          <R2 t="13. Khoảng bù" v={fmt(r.ETC_ALLOW)} />
          <R2 t="Cộng" v={fmt(r.GROSS_SAL)} hl="p" />
        </View>

        {/* KHẤU TRỪ */}
        <Text style={styles.sectionTitle}>KHẤU TRỪ</Text>
        <View style={styles.table}>
          <R2 t="1. BHYT (1.5%)" v={fmt(r.HEALTH_INS)} />
          <R2 t="2. BHXH (8%)" v={fmt(r.SOCIAL_INS)} />
          <R2 t="3. BH thất nghiệp (1%)" v={fmt(r.UNEMPLOY_INS)} />
          <R3 t="4. Thuế thu nhập" m={`KTGC: ${fmt(r.FAM_COND_DED)}`} v={fmt(r.INCOME_TAX)} />
          <R2 t="5. Tạm ứng kỳ 1" v={fmt(r.FIRST_SAL)} />
          <R2 t="Cộng khấu trừ" v={fmt((r.TOT_DEDUCTION||0)-(r.TOT_THUHO||0))} hl="r" />
          <R2 t="THỰC NHẬN (Chưa gồm thu hộ)" v={fmt((r.NET_SAL||0)+(r.TOT_THUHO||0))} hl="g" />
        </View>

        {/* PHÉP - TĂNG CA */}
        <Text style={styles.sectionTitle}>PHÉP - TĂNG CA</Text>
        <View style={styles.table}>
          <Header4 />
          <R4 t="1. Tăng ca bình thường (150%)" v1={fmt(r.O_N_N)} v2={fmt(r.OVERTIME_N)} v3={fmt(r.O_C_N)} />
          <R4 t="2. Tăng ca chủ nhật (200%)" v1={fmt(r.O_N_S)} v2={fmt(r.OVERTIME_S)} v3={fmt(r.O_C_S)} />
          <R4 t="3. Tăng ca lễ (300%)" v1={fmt(r.O_N_H)} v2={fmt(r.OVERTIME_H)} v3={fmt(r.O_C_H)} />
        </View>

        {/* CÁC KHOẢN THU HỘ */}
        <Text style={styles.sectionTitle}>CÁC KHOẢN THU HỘ</Text>
        <View style={styles.table}>
          <R2 t="1. Vay ngân hàng" v={fmt(r.LOAN_BANK)} />
          <R2 t="2. Tiền thẻ siêu thị" v={fmt(r.VOUCHER)} />
          <R2 t="3. Phí công đoàn" v={fmt(r.TRADE_UNION)} />
          <R2 t="4. Các khoản trừ khác" v={fmt(r.ETC_DEDUC)} />
          <R2 t="5. Tiền tiết kiệm" v={fmt(r.SAVING)} />
          <R2 t="6. Vay luân phiên cứu trợ" v={fmt(r.LUAN_PHIEN)} />
          <R2 t="7. Tiền Mobivi" v={fmt(r.MOBIVI_DED)} />
          <R2 t={r.PERIOD_DIV==="001"?"8. Tiền ăn sáng (Kỳ 1)":"8. Tiền ăn sáng (Kỳ 1+2)"} v={fmt(r.BREAKFAST_DED)} />
          <R2 t="9. Tiền tương trợ" v={fmt(r.MUTUAL_AID)} />
          <R2 t="Cộng Thu Hộ" v={fmt(r.TOT_THUHO)} hl="r" />
          <R2 t="Thực nhận (Sau khấu trừ & thu hộ)" v={fmt(r.NET_SAL)} hl="g" />
        </View>

        {/* Info & Footer */}
        <View style={styles.infoBox}>
          <View style={styles.infoItem}>
            <Text><Text style={styles.infoLabel}>Số TK: </Text><Text style={styles.infoValue}>{r.ACCOUNT||''}</Text></Text>
          </View>
          <View style={styles.infoItem}>
            <Text><Text style={styles.infoLabel}>MST: </Text><Text style={styles.infoValue}>{r.TAX_CODE||''}</Text></Text>
          </View>
          <View style={styles.infoItem}>
            <Text><Text style={styles.infoLabel}>Số sổ BHXH: </Text><Text style={styles.infoValue}>{r.INS_CARD||''}</Text></Text>
          </View>
        </View>
        <Text style={styles.footer}>Ngày trả lương: {r.PERIOD_DIV==="001"?`25/${r.PAY_TEXT}`:`10/${r.PAY_TEXT}`}</Text>
        </View>
      </Page>
    </Document>
  );
};

// VJ3 Salary PDF - SINGLE COLUMN Layout
export const Vj3SalaryPdf: React.FC<SalaryPdfProps> = ({ data }) => {
  const r = data[0] || {};
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.container}>
        <Text style={styles.title}>PHIẾU LƯƠNG</Text>
        <Text style={styles.subtitle}>
          Phiếu lương kỳ {r.PERIOD_DIV === '001' ? '1' : '2'}  -  Tháng: {r.PAY_TEXT || ''}
        </Text>
        
        {/* MỨC LƯƠNG PHỤ CẤP */}
        <Text style={styles.sectionTitle}>MỨC LƯƠNG PHỤ CẤP</Text>
        <View style={styles.table}>
          <R2 t="1. Lương cơ bản" v={fmt(r.BASIC_SAL)} />
          <R3 t="2. Lương nhóm công việc" m={`Nhóm ${fmt(r.JOB_SAL_DIV)==='0'?'':fmt(r.JOB_SAL_DIV)}`} v={fmt(r.JOB_SAL)}/>   
          <R2 t="3. Tổng lương cơ bản" v={fmt((r.BASIC_SAL||0)+(r.JOB_SAL||0))} />
          <R3 t="4. Thưởng chuyên cần" m={r.LEV_FULL||''} v={fmt(r.FULLWORK_ALLOW)} />
          <R3 t="5. Tiền trách nhiệm" m={fmt(r.POS_VAL)} v={fmt(r.POSITION_ALLOW)} />
          <R3 t="6. P/C thâm niên" m={fmt(r.SENIORITY_VAL)} v={fmt(r.SENIORITY_ALLOW)} />
          <R3 t="7. P/C MA/Nos/Sensei/..." m={String(r.OTHER_DIV||'')} v={fmt(r.SUPLEMENTED_ALLOW)} />
          <R2 t="8. P/C BH (Hưu trí)" v={fmt(r.BH_HUUTRI)} />
          <R2 t="9. P/C con nhỏ" v={fmt(r.CHILD_ALLOW)} />
          <R2 t="10. Tiền điện thoại" v={fmt(r.HANDPHONE_ALLOW)} />
          <R2 t="11. BH tai nạn & NT" v={fmt(r.ACCIDENT_INS)} />
          <R2 t="12. Hỗ trợ đi lại, nhà ở" v={fmt(r.LIVE_ALLOW)} />
          <R2 t="13. P/C PCCC" v={fmt(r.PCCC_ALLOW)} />
          <R2 t="14. Hỗ trợ NLD kết hôn" v={fmt(r.WEDDING_GIFT)} />
        </View>

        {/* NHẬN */}
        <Text style={styles.sectionTitle}>NHẬN</Text>
        <View style={styles.table}>
          <R2 t="1. Tiền lương tháng" v={fmt(r.TOT_BASIC_SAL)} />
          <R3 t="2. Lương vắng mặt không lương" m={fmt(r.TOT_ABSENT)} v={fmt(r.TOT_ABSENT_SAL)} />
          <R3 t="3. Lương làm việc thực tế" m={fmt(r.TOT_DAY)} v={fmt(r.BASIC_PAY)} />
          <R3 t="4. Số giờ ra ngoài" m={fmt(r.DEDUC_TIME)} v="" />
          <R3 t="5. Phụ cấp ca B (15%)" m={fmt(r.B_OT)} v={fmt(r.B_SHIFT_ALLOW)} />
          <R3 t="6. Ca đêm (35%)" m={fmt(r.NGT_OT)} v={fmt(r.NIGHT_ALLOW)} />
          <R3 t="7. Phép năm/nghỉ hưởng lương" m={fmt(r.PAID_LEAVE)} v={fmt(r.LEAVE_ALLOW)} />
          <R3 t="8. Chủ nhật" m={fmt(r.SUNDAY)} v={fmt(r.SUNDAY_ALLOW)} />
          <R3 t="9. Lễ" m={fmt(r.HOLIDAY)} v={fmt(r.HOLIDAY_ALLOW)} />
          <R3 t="10. Nghỉ lễ" m={fmt(r.HOLIDAY_LEAVE)} v={fmt(r.HOLI_LEAVE_ALLOW)} />
          <R3 t="11. Hỗ trợ nghỉ thỏa thuận" m={fmt(r.LEAVE_HOURS)} v={fmt(r.STOPPAGE_LEAVE)} />
          <R2 t="12. P/C Ngoài giờ" v={fmt(r.OVERTIME_ALLOW)} />
          <R2 t="13. Khoảng bù" v={fmt(r.ETC_ALLOW)} />
          <R3 t="14. Hỗ trợ hành kinh" m={fmt(r.MENSTRUCT_HOUR)} v={fmt(r.MENSTRUCT_AMT)} />
          <R2 t="Cộng" v={fmt(r.GROSS_SAL)} hl="p" />
        </View>

        {/* KHẤU TRỪ */}
        <Text style={styles.sectionTitle}>KHẤU TRỪ</Text>
        <View style={styles.table}>
          <R2 t="1. BHYT (1.5%)" v={fmt(r.HEALTH_INS)} />
          <R2 t="2. BHXH (8%)" v={fmt(r.SOCIAL_INS)} />
          <R2 t="3. BH thất nghiệp (1%)" v={fmt(r.UNEMPLOY_INS)} />
          <R3 t="4. Thuế thu nhập" m={`KTGC: ${fmt(r.FAM_COND_DED)}`} v={fmt(r.INCOME_TAX)} />
          <R2 t="5. Tạm ứng kỳ 1" v={fmt(r.FIRST_SAL)} />
          <R2 t="Cộng khấu trừ" v={fmt(r.TOT_DEDUCTION)} hl="r" />
          <R2 t="THỰC NHẬN (Chưa gồm thu hộ)" v={fmt(r.NET_SAL)} hl="g" />
        </View>

        {/* PHÉP - TĂNG CA */}
        <Text style={styles.sectionTitle}>PHÉP - TĂNG CA</Text>
        <View style={styles.table}>
          <Header4 />
          <R4 t="1. Tăng ca bình thường (150%)" v1={fmt(r.O_N_N)} v2={fmt(r.OVERTIME_N)} v3={fmt(r.O_C_N)} />
          <R4 t="2. Tăng ca chủ nhật (200%)" v1={fmt(r.O_N_S)} v2={fmt(r.OVERTIME_S)} v3={fmt(r.O_C_S)} />
          <R4 t="3. Tăng ca lễ (300%)" v1={fmt(r.O_N_H)} v2={fmt(r.OVERTIME_H)} v3={fmt(r.O_C_H)} />
        </View>

        {/* CÁC KHOẢN THU HỘ */}
        <Text style={styles.sectionTitle}>CÁC KHOẢN THU HỘ</Text>
        <View style={styles.table}>
          <R2 t="1. Phí công đoàn" v={fmt(r.TRADE_UNION)} />
          <R2 t="2. Các khoản trừ khác" v={fmt(r.ETC_DEDUC)} />
          <R2 t="3. Tiền ăn sáng" v={fmt(r.BREAKFAST_DED)} />
          <R2 t="Cộng Thu Hộ" v={fmt(r.TOT_THUHO)} hl="r" />
          <R2 t="Thực nhận (Sau khấu trừ & thu hộ)" v={fmt(r.NET_SAL)} hl="g" />
        </View>

        {/* Info & Footer */}
        <View style={styles.infoBox}>
          <View style={styles.infoItem}>
            <Text><Text style={styles.infoLabel}>Số TK: </Text><Text style={styles.infoValue}>{r.ACCOUNT||''}</Text></Text>
          </View>
          <View style={styles.infoItem}>
            <Text><Text style={styles.infoLabel}>MST: </Text><Text style={styles.infoValue}>{r.TAX_CODE||''}</Text></Text>
          </View>
          <View style={styles.infoItem}>
            <Text><Text style={styles.infoLabel}>Số sổ BHXH: </Text><Text style={styles.infoValue}>{r.INS_CARD||''}</Text></Text>
          </View>
        </View>
        <Text style={styles.footer}>Ngày trả lương: {r.PERIOD_DIV==="001"?`25/${r.PAY_TEXT}`:`10/${r.PAY_TEXT}`}</Text>
        </View>
      </Page>
    </Document>
  );
};

export type { SalaryData, SalaryPdfProps };
