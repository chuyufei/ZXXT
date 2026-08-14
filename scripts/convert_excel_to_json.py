# -*- coding: utf-8 -*-
"""
黑龙江专升本择校系统 - Excel 数据转换脚本
将93个.xls一分一段表 + 2个.xlsx数据表转换为前端使用的JSON文件

用法:
    C:\\Users\\19559\\AppData\\Local\\Programs\\Python\\Python313\\python.exe scripts\\convert_excel_to_json.py
"""

import pandas as pd
import json
import os
import re
from datetime import date

# ============ 路径配置 ============
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, '需求数据表')
OUTPUT_DIR = os.path.join(BASE_DIR, 'public', 'data')

NORMAL_DIR = os.path.join(DATA_DIR, '普通类型一分段统计表')
SPECIAL_DIR = os.path.join(DATA_DIR, '特殊类型一分段统计表')
PLAN_FILE = os.path.join(DATA_DIR, '黑龙江2026招生计划与投档线-7.2-一维表.xlsx')
MAPPING_FILE = os.path.join(DATA_DIR, '25年黑龙江专升本专业对照表.xlsx')

TODAY = date.today().isoformat()


def ensure_output_dirs():
    """创建输出目录结构"""
    os.makedirs(os.path.join(OUTPUT_DIR, 'scoreTables', 'normal'), exist_ok=True)
    os.makedirs(os.path.join(OUTPUT_DIR, 'scoreTables', 'special'), exist_ok=True)


# ============ 步骤1: 构建代码→类别名称映射 ============
def build_code_name_map():
    """从普通类型一分段统计表文件名提取代码到类别名称的映射
    文件名格式: 2026年黑龙江省普通高校专升本考生总成绩一分段统计表【18计算机科学与技术、软件工程】.xls
    """
    code_map = {}
    for f in os.listdir(NORMAL_DIR):
        if not f.endswith('.xls'):
            continue
        m = re.search(r'【(\d+)(.+?)】', f)
        if m:
            code = m.group(1).zfill(2)
            name = m.group(2).strip()
            code_map[code] = name
    # 也从特殊类型表补充
    for f in os.listdir(SPECIAL_DIR):
        if not f.endswith('.xls'):
            continue
        m = re.search(r'【(\d+)(.+?)】', f)
        if m:
            code = m.group(1).zfill(2)
            if code not in code_map:
                code_map[code] = m.group(2).strip()
    print(f"  代码映射: {len(code_map)} 个代码")
    return code_map


# ============ 步骤2: 转换一分一段表 ============
def convert_score_tables(code_map):
    """转换93个.xls一分一段表为JSON"""
    count = 0
    for table_type, input_dir, label in [
        ('normal', NORMAL_DIR, '普通'),
        ('special', SPECIAL_DIR, '特殊')
    ]:
        output_dir = os.path.join(OUTPUT_DIR, 'scoreTables', table_type)
        for f in sorted(os.listdir(input_dir)):
            if not f.endswith('.xls'):
                continue

            # 从文件名提取代码
            m = re.search(r'【(\d+)', f)
            if not m:
                print(f"  警告: 无法从文件名提取代码: {f}")
                continue
            code = m.group(1).zfill(2)

            # 读取Excel: 第0行是标题(合并单元格), 第1行是表头
            filepath = os.path.join(input_dir, f)
            df = pd.read_excel(filepath, header=1)
            df = df.dropna(how='all')

            # 确保列名为字符串并清理
            df.columns = [str(c).strip() for c in df.columns]

            # 转换数据为entries数组
            entries = []
            for _, row in df.iterrows():
                score_val = row.iloc[0]
                count_val = row.iloc[1]
                cum_val = row.iloc[2]
                if pd.isna(score_val):
                    continue
                entries.append({
                    "score": int(score_val),
                    "count": int(count_val) if pd.notna(count_val) else 0,
                    "cumulative": int(cum_val) if pd.notna(cum_val) else 0
                })

            if not entries:
                print(f"  警告: {f} 无有效数据")
                continue

            # entries应该按分数降序排列(源数据已是降序)
            entries.sort(key=lambda x: x['score'], reverse=True)

            output = {
                "code": code,
                "type": table_type,
                "categoryName": code_map.get(code, ""),
                "totalCount": entries[-1]['cumulative'],
                "maxScore": entries[0]['score'],
                "minScore": entries[-1]['score'],
                "entries": entries
            }

            output_path = os.path.join(output_dir, f'{code}.json')
            with open(output_path, 'w', encoding='utf-8') as fp:
                json.dump(output, fp, ensure_ascii=False, separators=(',', ':'))

            count += 1

    print(f"  一分一段表: 转换 {count} 个文件")


# ============ 步骤3: 转换招生计划表 ============
def convert_enrollment_plan(code_map):
    """转换招生计划表, 按(院校+专业)分组, 交叉代码合并"""
    df = pd.read_excel(PLAN_FILE, sheet_name='终稿', header=1)
    df = df.dropna(how='all')

    # 清理列名(去除换行符)
    df.columns = [str(c).replace('\n', '').strip() for c in df.columns]

    # ffill合并单元格(前5列保险)
    fill_cols = list(df.columns[:5])
    for col in fill_cols:
        df[col] = df[col].ffill()

    # 过滤空行
    df = df[df[fill_cols[0]].notna() & (df[fill_cols[0]].astype(str).str.strip() != '')]

    # 用列索引访问关键列(避免列名匹配问题)
    # 列索引: 0=院校名称, 1=公办/民办, 2=所在地, 3=招生专业名称, 4=学制
    # 22=2026计划数, 23=2026单列计划数, 24=普通实际招生数量.1(2026实招)
    # 25=2026录取分数线, 26=专业代码, 27=可填报该招生专业的专业类别
    # 28=专业基础课考试科目, 29=备注

    def get_col(idx):
        """安全获取列值"""
        if idx < len(df.columns):
            return df.iloc[:, idx]
        return pd.Series([None] * len(df))

    # 标准化代码
    def normalize_code(val):
        if pd.isna(val):
            return ''
        try:
            return str(int(float(val))).zfill(2)
        except (ValueError, TypeError):
            s = str(val).strip()
            nums = re.findall(r'\d+', s)
            if nums:
                return nums[0].zfill(2)
            return ''

    df['_code'] = get_col(26).apply(normalize_code)
    df = df[df['_code'] != ''].copy()

    # 按(院校+专业)分组
    records = []
    record_id = 0

    school_col = get_col(0)
    major_col = get_col(3)

    for (school, major), group in df.groupby([school_col, major_col]):
        if pd.isna(school) or str(school).strip() == '':
            continue

        codes = sorted(group['_code'].unique())
        category_names = []
        for code in codes:
            row = group[group['_code'] == code].iloc[0]
            cat_name = str(get_col(27).iloc[row.name]) if pd.notna(get_col(27).iloc[row.name]) else ''
            category_names.append(cat_name)

        first = group.iloc[0]
        first_idx = first.name

        # 解析2026计划数
        plan_raw = get_col(22).iloc[first_idx]
        is_active = True
        plan_2026 = None
        if pd.notna(plan_raw):
            if isinstance(plan_raw, (int, float)):
                plan_2026 = int(plan_raw)
            elif isinstance(plan_raw, str) and '停' in plan_raw:
                is_active = False
            else:
                try:
                    plan_2026 = int(float(plan_raw))
                except (ValueError, TypeError):
                    pass

        # 2026单列计划数
        special_raw = get_col(23).iloc[first_idx]
        special_2026 = None
        if pd.notna(special_raw):
            try:
                special_2026 = int(float(special_raw))
            except (ValueError, TypeError):
                special_2026 = 0
        elif plan_2026 is not None:
            special_2026 = 0

        # 计算普通名额
        normal_quota = None
        if plan_2026 is not None and special_2026 is not None:
            normal_quota = plan_2026 - special_2026

        # 2026录取分数线
        score_raw = get_col(25).iloc[first_idx]
        score_line = None
        if pd.notna(score_raw):
            try:
                score_line = float(score_raw)
            except (ValueError, TypeError):
                pass

        # 2026实际招生
        actual_raw = get_col(24).iloc[first_idx]
        actual = None
        if pd.notna(actual_raw):
            try:
                actual = int(float(actual_raw))
            except (ValueError, TypeError):
                pass

        # 学制
        duration_val = get_col(4).iloc[first_idx]
        duration = None
        if pd.notna(duration_val):
            try:
                duration = int(float(duration_val))
            except (ValueError, TypeError):
                pass

        # 院校性质
        school_type = str(get_col(1).iloc[first_idx]).strip() if pd.notna(get_col(1).iloc[first_idx]) else ''
        # 所在地
        location = str(get_col(2).iloc[first_idx]).strip() if pd.notna(get_col(2).iloc[first_idx]) else ''
        # 考试科目
        exam_subj = str(get_col(28).iloc[first_idx]).strip() if pd.notna(get_col(28).iloc[first_idx]) else ''
        # 备注
        remark = str(get_col(29).iloc[first_idx]).strip() if pd.notna(get_col(29).iloc[first_idx]) else ''

        records.append({
            "id": record_id,
            "schoolName": str(school).strip(),
            "schoolType": school_type,
            "location": location,
            "majorName": str(major).strip(),
            "duration": duration,
            "codes": codes,
            "categoryNames": category_names,
            "isCrossCode": len(codes) > 1,
            "plan2026": plan_2026,
            "specialPlan2026": special_2026,
            "normalQuota": normal_quota,
            "actualAdmission2026": actual,
            "scoreLine2026": score_line,
            "examSubject": exam_subj,
            "remark": remark,
            "isActive": is_active
        })
        record_id += 1

    output = {
        "version": "2026",
        "generatedAt": TODAY,
        "totalGroups": len(records),
        "records": records
    }

    output_path = os.path.join(OUTPUT_DIR, 'enrollmentPlan.json')
    with open(output_path, 'w', encoding='utf-8') as fp:
        json.dump(output, fp, ensure_ascii=False, separators=(',', ':'))

    active_count = sum(1 for r in records if r['isActive'])
    cross_count = sum(1 for r in records if r['isCrossCode'])
    print(f"  招生计划: {len(records)} 组 (活跃:{active_count}, 交叉代码:{cross_count})")


# ============ 步骤4: 转换专业对照表 ============
def convert_major_mapping():
    """转换专业对照表"""
    df = pd.read_excel(MAPPING_FILE, sheet_name=0, header=1)
    df = df.dropna(how='all')

    # 跳过副表头行(R2, 第0数据行)
    # 副表头第5列是"专业类别代码"
    if len(df) > 0:
        first_row = df.iloc[0]
        if str(first_row.iloc[4]).strip() == '专业类别代码' or str(first_row.iloc[0]).strip() == '':
            df = df.iloc[1:].copy()

    # 清理列名
    df.columns = [str(c).strip() for c in df.columns]

    records = []
    for _, row in df.iterrows():
        # 跳过空行
        if pd.isna(row.iloc[0]) or str(row.iloc[0]).strip() in ('', ' '):
            continue

        # 代码标准化
        code_raw = row.iloc[4]
        code = ''
        if pd.notna(code_raw):
            try:
                code = str(int(float(code_raw))).zfill(2)
            except (ValueError, TypeError):
                s = str(code_raw).strip()
                nums = re.findall(r'\d+', s)
                if nums:
                    code = nums[0].zfill(2)

        # 学制
        duration = None
        if pd.notna(row.iloc[3]):
            try:
                duration = int(float(row.iloc[3]))
            except (ValueError, TypeError):
                pass

        records.append({
            "schoolCode": str(row.iloc[0]).strip() if pd.notna(row.iloc[0]) else '',
            "schoolName": str(row.iloc[1]).strip() if pd.notna(row.iloc[1]) else '',
            "majorName": str(row.iloc[2]).strip() if pd.notna(row.iloc[2]) else '',
            "duration": duration,
            "targetCode": code,
            "targetCategoryName": str(row.iloc[5]).strip() if pd.notna(row.iloc[5]) else ''
        })

    output = {
        "version": "2025",
        "generatedAt": TODAY,
        "totalRecords": len(records),
        "records": records
    }

    output_path = os.path.join(OUTPUT_DIR, 'majorMapping.json')
    with open(output_path, 'w', encoding='utf-8') as fp:
        json.dump(output, fp, ensure_ascii=False, separators=(',', ':'))

    print(f"  专业对照表: {len(records)} 条记录")


# ============ 步骤5: 生成manifest.json ============
def generate_manifest(code_map):
    """生成代码元数据索引"""
    normal_codes = set()
    for f in os.listdir(NORMAL_DIR):
        if f.endswith('.xls'):
            m = re.search(r'【(\d+)', f)
            if m:
                normal_codes.add(m.group(1).zfill(2))

    special_codes = set()
    for f in os.listdir(SPECIAL_DIR):
        if f.endswith('.xls'):
            m = re.search(r'【(\d+)', f)
            if m:
                special_codes.add(m.group(1).zfill(2))

    all_codes = sorted(normal_codes | special_codes)

    # 构建01-54所有代码的信息
    codes_obj = {}
    for i in range(1, 55):
        code = f"{i:02d}"
        codes_obj[code] = {
            "name": code_map.get(code, ""),
            "hasNormalTable": code in normal_codes,
            "hasSpecialTable": code in special_codes
        }

    all_possible = set(f"{i:02d}" for i in range(1, 55))
    normal_missing = sorted(all_possible - normal_codes)
    special_missing = sorted(all_possible - special_codes)

    manifest = {
        "version": "2026",
        "generatedAt": TODAY,
        "dataSources": {
            "scoreTable": "2026年一分一段表",
            "enrollmentPlan": "2026年招生计划与投档线",
            "majorMapping": "2025年专科专业对照表"
        },
        "codes": codes_obj,
        "normalMissingCodes": normal_missing,
        "specialMissingCodes": special_missing,
        "totalCodes": len(all_codes)
    }

    output_path = os.path.join(OUTPUT_DIR, 'manifest.json')
    with open(output_path, 'w', encoding='utf-8') as fp:
        json.dump(manifest, fp, ensure_ascii=False, separators=(',', ':'))

    print(f"  Manifest: {len(all_codes)} 个代码 (普通缺{len(normal_missing)}, 特殊缺{len(special_missing)})")


# ============ 主入口 ============
if __name__ == '__main__':
    print("=" * 50)
    print("黑龙江专升本择校系统 - 数据转换")
    print("=" * 50)

    ensure_output_dirs()
    print(f"输出目录: {OUTPUT_DIR}")

    print("\n[1/5] 构建代码映射...")
    code_map = build_code_name_map()

    print("\n[2/5] 转换一分一段表...")
    convert_score_tables(code_map)

    print("\n[3/5] 转换招生计划表...")
    convert_enrollment_plan(code_map)

    print("\n[4/5] 转换专业对照表...")
    convert_major_mapping()

    print("\n[5/5] 生成manifest...")
    generate_manifest(code_map)

    print("\n" + "=" * 50)
    print("转换完成!")
    print("=" * 50)
