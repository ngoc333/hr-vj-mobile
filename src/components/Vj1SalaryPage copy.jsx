import { useRef, useState } from "react";
import { BadgeDollarSign, CreditCard, IdCard, FileDown, Loader2 } from "lucide-react";
import { formatnumber } from "../utils/format";
// @ts-ignore
import { exportToPdf } from "../utils/exportPdf";
// @ts-ignore
import { Card } from "./ui/card";
// @ts-ignore
import { Label } from "./ui/label";
// @ts-ignore
import { Button } from "./ui/button";
// @ts-ignore
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableCell,
} from "./ui/table";

const Row3Cell = ({ title1, title2, value }) => (
    <TableRow className="border-b border-border">
        <TableCell header className="text-left break-words whitespace-normal text-[10px] sm:text-sm md:text-base lg:text-lg px-1 sm:px-2 py-0.5 sm:py-1 border border-[#0f005f] leading-tight min-w-0 max-w-[35%]">{title1}</TableCell>
        <TableCell header className="text-center break-words whitespace-normal text-[10px] sm:text-sm md:text-base lg:text-lg px-1 sm:px-2 py-0.5 sm:py-1 border border-[#0f005f] leading-tight min-w-0 max-w-[25%]">{title2}</TableCell>
        <TableCell className="text-right break-words whitespace-nowrap text-[10px] sm:text-sm md:text-base lg:text-lg px-1 sm:px-2 py-0.5 sm:py-1 border border-[#0f005f] leading-tight w-[40%]">{value}</TableCell>
    </TableRow>
);

const Row2Cell = ({ colSpan = 2, highlight, title, value }) => (
    <TableRow className="border-b border-border">
        <TableCell header colSpan={colSpan} className={`${highlight?.cell || "text-left break-words whitespace-normal text-[10px] sm:text-sm md:text-base lg:text-lg px-1 sm:px-2 py-0.5 sm:py-1 leading-tight min-w-0 max-w-[60%]"} border border-[#0f005f]`} >
            {title}
        </TableCell>
        <TableCell className={`text-right ${highlight?.value || "break-words whitespace-nowrap text-[10px] sm:text-sm md:text-base lg:text-lg px-1 sm:px-2 py-0.5 sm:py-1 leading-tight w-[40%]"} border border-[#0f005f]`}>{value}</TableCell>
    </TableRow>
);

const Row4Cell = ({ title, value1, value2, value3 }) => (
    <TableRow className="border-b border-border">
        <TableCell header className="text-left break-words whitespace-normal text-[10px] sm:text-sm md:text-base lg:text-lg px-1 sm:px-2 py-0.5 sm:py-1 border border-[#0f005f] leading-tight min-w-0 max-w-[30%]">{title}</TableCell>
        <TableCell className="text-center break-words whitespace-normal text-[10px] sm:text-sm md:text-base lg:text-lg px-1 sm:px-2 py-0.5 sm:py-1 border border-[#0f005f] leading-tight min-w-0 w-[20%]">{value1}</TableCell>
        <TableCell className="text-right break-words whitespace-nowrap text-[10px] sm:text-sm md:text-base lg:text-lg px-1 sm:px-2 py-0.5 sm:py-1 border border-[#0f005f] leading-tight w-[25%]">{value2}</TableCell>
        <TableCell className="text-right break-words whitespace-nowrap text-[10px] sm:text-sm md:text-base lg:text-lg px-1 sm:px-2 py-0.5 sm:py-1 border border-[#0f005f] leading-tight w-[25%]">{value3}</TableCell>
    </TableRow>
);

const sectionTitle = (title) => (
    <Label className="text-foreground font-bold p-2 block mb-2">{title}</Label>
);

const Vj1SalaryPage = ({ data }) => {
    const contentRef = useRef(null);
    const [exporting, setExporting] = useState(false);

    const handleExportPdf = async () => {
        const month = data[0]?.PAY_TEXT || 'thang';
        const period = data[0]?.PERIOD_DIV === "001" ? "ky1" : "ky2";
        const filename = `phieu-luong-${month}-${period}.pdf`;
        
        await exportToPdf({
            filename,
            element: contentRef.current,
            onStart: () => setExporting(true),
            onComplete: () => setExporting(false),
            onError: (error) => {
                console.error('Export failed:', error);
                setExporting(false);
                alert('Có lỗi xảy ra khi xuất PDF. Vui lòng thử lại.');
            },
        });
    };

    return (
        <div className="flex flex-col text-foreground w-full gap-4">

            {/* PDF Content */}
            <div ref={contentRef}>
            {/* MỨC LƯƠNG PHỤ CẤP + NHẬN + KHẤU TRỪ */}
            <Card className="p-4 sm:p-8 px-2 sm:px-8">
                {sectionTitle("MỨC LƯƠNG PHỤ CẤP: (**:Mức lương & Phụ cấp tính lương & Đóng BH)")}
                {data.map((row, index) => (
                    <div className="w-full overflow-hidden" key={index}>
                        <Table className="w-full text-[10px] sm:text-sm md:text-base lg:text-lg border border-border border-collapse table-fixed">
                            <TableBody>
                                <Row2Cell title="1. Lương cơ bản" value={formatnumber(row?.BASIC_SAL)} />
                                <Row3Cell title1="2. Lương nhóm công việc" title2="Nhóm" value={row?.JOB_SAL_DIV} />
                                <Row2Cell title="3. Tổng lương cơ bản" value={formatnumber(row?.BASIC_SAL + row?.JOB_SAL)} />
                                <Row3Cell title1="4. Thưởng chuyên cần" title2={row?.LEV_FULL} value={formatnumber(row?.FULLWORK_ALLOW)} />
                                <Row3Cell title1="5. Tiền trách nhiệm" title2={formatnumber(row?.POS_VAL)} value={formatnumber(row?.POSITION_ALLOW)} />
                                <Row3Cell title1="6. P/C ngoại ngữ" title2={formatnumber(row?.LANGUAGE_VAL)} value={formatnumber(row?.LANGUAGE_ALLOW)} />
                                <Row3Cell title1="7. P/C thâm niên" title2={formatnumber(row?.SENIORITY_VAL)} value={formatnumber(row?.SENIORITY_ALLOW)} />
                                <Row3Cell title1="8. P/C học vị/Performance" title2={formatnumber(row?.DIPLOMA_VAL)} value={formatnumber(row?.DIPLOMA_ALLOW)} />
                                <Row3Cell title1="9. P/C MA/Nos/Sensei/PCC/Parking-lot/HTech/SH:**" title2={formatnumber(row?.OTHER_DIV)} value={formatnumber(row?.SUPLEMENTED_ALLOW)} />
                                <Row2Cell title="10.P/C BH (Hưu trí)" value={formatnumber(row?.BH_HUUTRI)} />
                                <Row2Cell title="11. P/C con nhỏ" value={formatnumber(row?.CHILD_ALLOW)} />
                                <Row2Cell title="12. Tiền điện thoại" value={formatnumber(row?.HANDPHONE_ALLOW)} />
                                <Row2Cell title="13. BH tai nạn & NT" value={formatnumber(row?.ACCIDENT_INS)} />
                                <Row2Cell title="14. Hỗ trợ đi lại, nhà ở" value={formatnumber(row?.LIVE_ALLOW)} />
                                <Row2Cell title="15. P/C PCCC:**" value={formatnumber(row?.PCCC_ALLOW)} />
                                <Row3Cell title1="16. Hỗ trợ hành kinh" title2={formatnumber(row?.MENSTRUCT_HOUR)} value={formatnumber(row?.MENSTRUCT_AMT)} />
                                <Row2Cell title="17.Hỗ trợ NLD kết hôn:" value={formatnumber(row?.WEDDING_GIFT)} />
                            </TableBody>
                        </Table>
                    </div>
                ))}

                {sectionTitle("NHẬN")}
                {data.map((row, index) => (
                    <div className="w-full" key={`nhận-${index}`}>
                        <Table className="w-full text-[10px] sm:text-sm md:text-base lg:text-lg border border-border border-collapse table-fixed">
                            <TableBody>
                                <Row2Cell title="1. Tiền lương tháng" value={formatnumber(row?.TOT_BASIC_SAL)} />
                                <Row3Cell title1="2. Tiền lương vắng mặt không có lương" title2={formatnumber(row?.TOT_ABSENT)} value={formatnumber(row?.TOT_ABSENT_SAL)} />
                                <Row3Cell title1="3. Tiền lương làm việc thực tế" title2={formatnumber(row?.TOT_DAY)} value={formatnumber(row?.BASIC_PAY)} />
                                <Row3Cell title1="4. Số giờ ra ngoài" title2={formatnumber(row?.DEDUC_TIME)} value={""} />
                                <Row3Cell title1="5. Phụ cấp ca B (15%):" title2={formatnumber(row?.B_OT)} value={formatnumber(row?.B_SHIFT_ALLOW)} />
                                <Row3Cell title1="6. Tiền trả thêm làm việc ca đêm(50%):" title2={formatnumber(row?.NGT_OT)} value={formatnumber(row?.NIGHT_ALLOW)} />
                                <Row3Cell title1="7. Phép năm/nghỉ hưởng lương" title2={formatnumber(row?.PAID_LEAVE)} value={formatnumber(row?.LEAVE_ALLOW)} />
                                <Row3Cell title1="8. Chủ nhật:" title2={formatnumber(row?.SUNDAY)} value={formatnumber(row?.SUNDAY_ALLOW)} />
                                <Row3Cell title1="9. Lễ" title2={row?.HOLIDAY} value={formatnumber(row?.HOLIDAY_ALLOW)} />
                                <Row3Cell title1="10. Nghỉ lễ" title2={formatnumber(row?.HOLIDAY_LEAVE)} value={formatnumber(row?.HOLI_LEAVE_ALLOW)} />
                                <Row3Cell title1="11. Hỗ trợ nghỉ thỏa thuận" title2={formatnumber(row?.LEAVE_HOURS)} value={formatnumber(row?.STOPPAGE_LEAVE)} />
                                <Row2Cell title="12. P/C Ngoài giờ" value={formatnumber(row?.OVERTIME_ALLOW)} />
                                <Row2Cell title="13. Khoảng bù" value={formatnumber(row?.ETC_ALLOW)} />
                                <Row2Cell 
                                    title="Cộng" 
                                    value={formatnumber(row?.GROSS_SAL)} 
                                    highlight={{ 
                                        value: "bg-primary/10 text-primary font-bold dark:bg-primary/20" 
                                    }} 
                                />
                            </TableBody>
                        </Table>
                    </div>
                ))}

                {sectionTitle("KHẤU TRỪ")}
                {data.map((row, index) => (
                    <div className="w-full" key={`khấu-${index}`}>
                        <Table className="w-full text-[10px] sm:text-sm md:text-base lg:text-lg border border-border border-collapse table-fixed">
                            <TableBody>
                                <Row2Cell title="1. BHYT(1.5%)" value={formatnumber(row?.HEALTH_INS)} />
                                <Row2Cell title="2. BHXH(8%)" value={formatnumber(row?.SOCIAL_INS)} />
                                <Row2Cell title="3. BH thất nghiệp(1%)" value={formatnumber(row?.UNEMPLOY_INS)} />
                                <Row3Cell title1="4. Thuế thu nhập" title2={formatnumber(row?.FAM_COND_DED)} value={formatnumber(row?.INCOME_TAX)} />
                                <Row2Cell title="5. Tạm ứng kỳ 1" value={formatnumber(row?.FIRST_SAL)} />
                                <Row2Cell 
                                    title="Cộng khấu trừ" 
                                    value={formatnumber(row?.TOT_DEDUCTION - row?.TOT_THUHO)} 
                                    highlight={{ 
                                        value: "bg-destructive/10 text-destructive font-bold dark:bg-destructive/20" 
                                    }} 
                                />
                                <Row2Cell 
                                    title="THỰC NHẬN (Chưa bao gồm khoản thu hộ)" 
                                    value={formatnumber(row?.NET_SAL + row?.TOT_THUHO)} 
                                    highlight={{ 
                                        value: "bg-green-500/10 text-green-600 font-bold dark:bg-green-500/20 dark:text-green-400" 
                                    }} 
                                />
                            </TableBody>
                        </Table>
                    </div>
                ))}
            </Card>

            {/* PHÉP - TĂNG CA */}
            <Card className="p-4 sm:p-8 px-2 sm:px-8">
                {sectionTitle("PHÉP - TĂNG CA")}
                {data.map((row, index) => (
                    <div className="w-full" key={index}>
                        <Table className="w-full text-[10px] sm:text-sm md:text-base lg:text-lg border border-border border-collapse table-fixed">
                            <TableHeader>
                                <TableRow className="border-b border-border">
                                    <TableCell header className="border border-[#0f005f]">DIỄN GIẢI</TableCell>
                                    <TableCell header className="border border-[#0f005f]">TĂNG CA ĐÊM</TableCell>
                                    <TableCell header className="border border-[#0f005f]">TRONG THÁNG</TableCell>
                                    <TableCell header className="border border-[#0f005f]">TRONG NĂM</TableCell>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <Row4Cell title="1. Số giờ tăng ca bình thường (150%)" value1={row?.O_N_N} value2={formatnumber(row?.OVERTIME_N)} value3={""} />
                                <Row4Cell title="2. Số giờ tăng ca chủ nhật(200%)" value1={row?.O_N_S} value2={formatnumber(row?.OVERTIME_S)} value3={""} />
                                <Row4Cell title="3. Số giờ tăng ca lễ(300%)" value1={row?.O_N_H} value2={formatnumber(row?.OVERTIME_H)} value3={""} />
                            </TableBody>
                        </Table>
                    </div>
                ))}
            </Card>

            {/* CÁC KHOẢN THU HỘ */}
            <Card className="p-4 sm:p-8 px-2 sm:px-8">
                {sectionTitle("CÁC KHOẢN THU HỘ")}
                {data.map((row, index) => (
                    <div className="w-full" key={index}>
                        <Table className="w-full text-[10px] sm:text-sm md:text-base lg:text-lg border border-border border-collapse table-fixed">
                            <TableHeader>
                                <TableRow>
                                    <TableCell header className="border border-[#0f005f]">DIỄN GIẢI</TableCell>
                                    <TableCell header className="border border-[#0f005f]">THÀNH TIỀN</TableCell>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <Row2Cell colSpan={1} title="1. Vay ngân hàng" value={formatnumber(row?.LOAN_BANK)} />
                                <Row2Cell colSpan={1} title="2. Tiền thẻ siêu thị" value={formatnumber(row?.VOUCHER)} />
                                <Row2Cell colSpan={1} title="3. Phí công đoàn" value={formatnumber(row?.TRADE_UNION)} />
                                <Row2Cell colSpan={1} title="4. Các khoản trừ khác" value={formatnumber(row?.ETC_DEDUC)} />
                                <Row2Cell colSpan={1} title="5. Tiền tiết kiệm" value={formatnumber(row?.SAVING)} />
                                <Row2Cell colSpan={1} title="6. Vay luân phiên cứu trợ" value={formatnumber(row?.LUAN_PHIEN)} />
                                <Row2Cell colSpan={1} title="7. Tiền Mobivi" value={formatnumber(row?.MOBIVI_DED)} />
                                <Row2Cell colSpan={1} title={row?.PERIOD_DIV === "001" ? "8. Tiền ăn sáng(Kỳ 1)" : "8. Tiền ăn sáng(Kỳ 1 + Kỳ 2):"} value={formatnumber(row?.BREAKFAST_DED)} />
                                <Row2Cell colSpan={1} title="9. Tiền tương trợ" value={formatnumber(row?.MUTUAL_AID)} />
                                <Row2Cell 
                                    colSpan={1} 
                                    title="Cộng Thu Hộ" 
                                    value={formatnumber(row?.TOT_THUHO)} 
                                    highlight={{ 
                                        value: "bg-destructive/10 text-destructive font-bold dark:bg-destructive/20" 
                                    }} 
                                />
                                <Row2Cell 
                                    colSpan={1} 
                                    title="Thực nhận (Sau khấu trừ và thu hộ)" 
                                    value={formatnumber(row?.NET_SAL)} 
                                    highlight={{ 
                                        value: "bg-green-500/10 text-green-600 font-bold dark:bg-green-500/20 dark:text-green-400" 
                                    }} 
                                />
                            </TableBody>
                        </Table>
                    </div>
                ))}
            </Card>

            {/* Số ngày phép tồn & info */}
            <Card className="p-4 sm:p-8 px-2 sm:px-8">
                {sectionTitle(`Số ngày phép tồn tính đến tháng ${data[0]?.ANNUAL_RE}`)}
                {data.map((row, index) => (
                    <div className="w-full" key={index}>
                        <Table className="w-full text-[10px] sm:text-sm md:text-base lg:text-lg border border-border border-collapse table-fixed">
                            <TableHeader>
                                <TableRow>
                                    <TableCell header className="text-sm sm:text-base md:text-lg lg:text-xl flex items-center gap-2 border border-[#0f005f] break-words">
                                        <CreditCard className="inline w-5 h-5 text-primary flex-shrink-0" />
                                        <span>Số tài khoản: {row?.ACCOUNT}</span>
                                    </TableCell>
                                    <TableCell header className="text-sm sm:text-base md:text-lg lg:text-xl flex items-center gap-2 border border-[#0f005f] break-words">
                                        <BadgeDollarSign className="inline w-5 h-5 text-primary flex-shrink-0" />
                                        <span>MST: {row?.TAX_CODE}</span>
                                    </TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell header className="text-sm sm:text-base md:text-lg lg:text-xl flex gap-2 border border-[#0f005f] break-words">
                                        <IdCard className="inline w-5 h-5 text-primary flex-shrink-0" />
                                        <span>Số sổ BHXH: {row?.INS_CARD}</span>
                                    </TableCell>
                                </TableRow>
                            </TableHeader>
                        </Table>
                    </div>
                ))}
                <Label className="text-foreground font-bold px-2 py-1 text-destructive block mt-4">
                    Ngày trả lương theo quy định: {data[0]?.PERIOD_DIV === "001" ? `25/${data[0]?.PAY_TEXT}` : `10/${data[0]?.PAY_TEXT}`}
                </Label>
            </Card>
            </div>
        </div>
    );
};

export default Vj1SalaryPage; 